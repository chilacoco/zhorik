const inquirer = require('inquirer')
const chalk = require('chalk')
const fs = require('fs')
const path = require('path')
const { generatePrompt } = require('./clients/claude')
const { generateVector } = require('./features/vectorGenerator')
const { analyzeDrift } = require('./features/driftAnalyzer')
const { generateWeeklyReport } = require('./features/weeklyReporter')
const { driftAnalyzer } = require('./features/driftAnalyzer')
const { vectorGenerator } = require('./features/vectorGenerator')
const { weeklyReporter } = require('./features/weeklyReporter')

console.log('✅ All features imported successfully')

const STATE_FILE = path.resolve(process.cwd(), '.zhorik_state.json')

async function promptSave(content, defaultFilename) {
  const { doSave } = await inquirer.prompt({
    name: 'doSave',
    type: 'confirm',
    message: 'Save to file?',
    default: false,
  })
  if (!doSave) return
  const { filename } = await inquirer.prompt({
    name: 'filename',
    message: 'File name:',
    default: defaultFilename,
  })
  const out = path.resolve(process.cwd(), filename)
  fs.writeFileSync(out, content)
  console.log(chalk.green(`Saved to ${out}`))
}

function loadState(){
  try{ return JSON.parse(fs.readFileSync(STATE_FILE,'utf8')) }catch(e){ return {sprint:null,vector:null,tasks:[]}}
}
function saveState(s){ fs.writeFileSync(STATE_FILE, JSON.stringify(s,null,2)) }

async function startMenu(){
  const state = loadState()
  while(true){
    const { action } = await inquirer.prompt({
      name: 'action',
      type: 'list',
      message: 'Выберите действие',
      choices: [
        {name:'View / Edit Project Vector', value:'vector'},
        {name:'Manage Sprints', value:'sprint'},
        {name:'Manage Tasks', value:'tasks'},
        {name:'Manage Blockers', value:'blockers'},
        {name:'Generate Developer Prompt (Claude)', value:'generate'},
        {name:'Export prompts to file', value:'export'},
        new inquirer.Separator('── AI Features ──'),
        {name:'Generate Vector Document (AI)', value:'vector-generate'},
        {name:'Check Task for Scope Drift (AI)', value:'task-check'},
        {name:'Generate Weekly Report (AI)', value:'weekly-report'},
        new inquirer.Separator('── New AI Features ──'),
        'Analyze task for drift',
        'Generate vector document',
        'Create weekly status report',
        new inquirer.Separator(),
        {name:'Exit', value:'exit'}
      ]
    })

    if(action==='exit') return

    if(action==='vector'){
      const { vector } = await inquirer.prompt({name:'vector', message:'Current project vector (short):', default: state.vector||''})
      state.vector = vector
      saveState(state)
      console.log(chalk.green('Vector updated'))
    }

    if(action==='sprint'){
      const { sprint } = await inquirer.prompt({name:'sprint', message:'Sprint goal / name:', default: state.sprint||''})
      state.sprint = sprint
      saveState(state)
      console.log(chalk.green('Sprint saved'))
    }

    if(action==='tasks'){
      console.log('\nTasks:')
      state.tasks.forEach((t,i)=> console.log(`${i+1}. ${t.title} [${t.status||'todo'}]`))
      const { tAction } = await inquirer.prompt({name:'tAction', type:'list', message:'Task action', choices:['add','edit','delete','back']})
      if(tAction==='add'){
        const t = await inquirer.prompt([{name:'title', message:'Title'},{name:'desc', message:'Description' }])
        state.tasks.push({title:t.title,desc:t.desc,status:'todo'})
        saveState(state)
        console.log(chalk.green('Task added'))
      }
      if(tAction==='delete'){
        const { idx } = await inquirer.prompt({name:'idx', message:'Index to delete (1-based)'})
        const i = parseInt(idx)-1
        if(!isNaN(i) && state.tasks[i]){ state.tasks.splice(i,1); saveState(state); console.log(chalk.green('Deleted')) }
      }
    }

    if(action==='blockers'){
      const { blocker } = await inquirer.prompt({name:'blocker', message:'Describe blocker to record:'})
      state.blockers = state.blockers||[]
      state.blockers.push({text:blocker, ts: new Date().toISOString()})
      saveState(state)
      console.log(chalk.yellow('Blocker recorded'))
    }

    if(action==='generate'){
      const prompt = await generatePrompt(state)
      console.log(chalk.blue('\n=== Generated Prompt ===\n'))
      console.log(prompt)
      console.log(chalk.blue('\n========================\n'))
    }

    if(action==='export'){
      const out = path.resolve(process.cwd(),'zhorik_prompts.txt')
      const prompt = await generatePrompt(state)
      fs.writeFileSync(out, prompt)
      console.log(chalk.green(`Prompts exported to ${out}`))
    }

    if (action === 'vector-generate') {
      const answers = await inquirer.prompt([
        { name: 'phase', message: 'Current project phase:', default: 'Development' },
        { name: 'vectorInput', message: 'Project vector (where are we heading):', default: state.vector || '' },
        { name: 'issuesRaw', message: 'Current issues/blockers (comma-separated, blank for none):' },
      ])
      const issues = answers.issuesRaw.split(',').map(s => s.trim()).filter(Boolean)
      console.log(chalk.yellow('\nGenerating vector document...\n'))
      try {
        const result = await generateVector({ phase: answers.phase, issues, vector: answers.vectorInput })
        console.log(chalk.blue('\n=== Vector Document ===\n'))
        console.log(result)
        console.log(chalk.blue('\n======================\n'))
        await promptSave(result, 'vector.md')
      } catch (e) {
        console.log(chalk.red('Error: ' + e.message))
      }
    }

    if (action === 'task-check') {
      const answers = await inquirer.prompt([
        { name: 'taskDesc', message: 'Task description:' },
        { name: 'sprintGoal', message: 'Current sprint goal:', default: state.sprint || '' },
        { name: 'vectorInput', message: 'Project vector:', default: state.vector || '' },
      ])
      console.log(chalk.yellow('\nAnalysing for scope drift...\n'))
      try {
        const result = await analyzeDrift(answers.taskDesc, { sprintGoal: answers.sprintGoal, vector: answers.vectorInput })
        const driftLabel = result.isDrift ? chalk.red('⚠ DRIFT') : chalk.green('✓ ON-VECTOR')
        console.log(`\nVerdict: ${driftLabel}`)
        console.log(chalk.bold('\nRecommendation:'), result.recommendation)
        if (result.devPrompt) {
          console.log(chalk.blue('\n=== Developer Prompt ===\n'))
          console.log(result.devPrompt)
          console.log(chalk.blue('\n=======================\n'))
        }
        const report = [
          '# Drift Analysis',
          '',
          `**Verdict:** ${result.isDrift ? 'DRIFT' : 'ON-VECTOR'}`,
          '',
          `**Recommendation:** ${result.recommendation}`,
          '',
          result.devPrompt ? `## Developer Prompt\n\n${result.devPrompt}` : '',
        ].join('\n')
        await promptSave(report, 'drift-analysis.md')
      } catch (e) {
        console.log(chalk.red('Error: ' + e.message))
      }
    }

    if (action === 'weekly-report') {
      const answers = await inquirer.prompt([
        { name: 'sprintGoal', message: 'Sprint goal:', default: state.sprint || '' },
        { name: 'weekNumber', message: 'Week number (blank to skip):' },
        { name: 'doneRaw', message: 'Completed this week (comma-separated, blank for none):' },
        { name: 'inProgressRaw', message: 'In progress (comma-separated, blank for none):' },
        { name: 'blockersRaw', message: 'Blockers/risks (comma-separated, blank for none):' },
      ])
      const done = answers.doneRaw.split(',').map(s => s.trim()).filter(Boolean)
      const inProgress = answers.inProgressRaw.split(',').map(s => s.trim()).filter(Boolean)
      const blockers = answers.blockersRaw.split(',').map(s => s.trim()).filter(Boolean)
      const weekNum = answers.weekNumber ? parseInt(answers.weekNumber) || null : null
      console.log(chalk.yellow('\nGenerating weekly report...\n'))
      try {
        const result = await generateWeeklyReport({ done, inProgress, blockers, sprintGoal: answers.sprintGoal, weekNumber: weekNum })
        console.log(chalk.blue('\n=== Weekly Report ===\n'))
        console.log(result)
        console.log(chalk.blue('\n====================\n'))
        await promptSave(result, `weekly-report-w${weekNum || 'X'}.md`)
      } catch (e) {
        console.log(chalk.red('Error: ' + e.message))
      }
    }

    switch (action) {
      case 'Analyze task for drift': {
        const { driftAnalyzer } = require('./features/driftAnalyzer');
        const { saveFile } = require('./utils/saveFile');
        const taskDesc = await inquirer.prompt([{ type: 'input', name: 'task', message: 'Task description:' }]);
        const result = await driftAnalyzer({
          taskDescription: taskDesc.task,
          sprintGoal: 'Evaluation Engine + RAG',
          vector: 'Phase 2: evaluate calls and generate scripts',
          outOfScope: 'Voice bot, multi-tenancy, real-time copilot'
        });
        console.log(JSON.stringify(result, null, 2));
        if (result.devPrompt) {
          await saveFile(
            result.devPrompt,
            `drift_analysis_${new Date().toISOString().slice(0,10)}.md`
          );
        }
        break;
      }

      case 'Generate vector document': {
        const { vectorGenerator } = require('./features/vectorGenerator');
        const { saveFile } = require('./utils/saveFile');
        const result = await vectorGenerator({
          currentState: 'Evaluation Engine MVP ready',
          problems: 'No vector document, team losing direction',
          phase: '2',
          successCriteria: 'agreement >= 70%'
        });
        console.log(result.content);
        await saveFile(result.content, result.filename);
        break;
      }

      case 'Create weekly status report': {
        const { weeklyReporter } = require('./features/weeklyReporter');
        const { saveFile } = require('./utils/saveFile');
        const done = await inquirer.prompt([{ type: 'input', name: 'done', message: 'What was done?' }]);
        const result = await weeklyReporter({
          whatDone: done.done,
          inProgress: 'Evaluation Engine calibration',
          blockers: 'None critical',
          risks: 'Team velocity depends on Golden Set quality',
          forecast: 'Phase 2 complete by end of May'
        });
        console.log(result.content);
        await saveFile(result.content, result.filename);
        break;
      }
    }
  }
}

module.exports = { startMenu }

if(require.main===module) startMenu()
