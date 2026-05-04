const chalk = require('chalk')
const { startMenu } = require('./index')

const HELP = `
${chalk.cyan('Zhorik')} — AI Sales Manager PM CLI

${chalk.bold('Usage:')} zhorik [--help]

Run without arguments to open the interactive menu.

${chalk.bold('Interactive menu commands:')}

  ${chalk.cyan('View / Edit Project Vector')}   Store the project direction string
  ${chalk.cyan('Manage Sprints')}               Set or update the current sprint goal
  ${chalk.cyan('Manage Tasks')}                 Add, edit or delete tasks
  ${chalk.cyan('Manage Blockers')}              Record a new blocker
  ${chalk.cyan('Generate Developer Prompt')}    Generate a dev prompt from current state (Claude)
  ${chalk.cyan('Export prompts to file')}       Save the generated prompt to zhorik_prompts.txt

${chalk.bold('AI Features:')}

  ${chalk.cyan('vector-generate')}    Generate a Yonote vector-document from phase, issues, and vector
  ${chalk.cyan('task-check')}         Analyse a new task request for scope drift
  ${chalk.cyan('weekly-report')}      Generate a weekly sprint status report for leadership

${chalk.bold('Options:')}

  --help, -h    Show this help message
`

module.exports = async function cli() {
  const args = process.argv.slice(2)
  if (args.includes('--help') || args.includes('-h') || args.includes('help')) {
    console.log(HELP)
    return
  }
  console.clear()
  console.log(chalk.cyan('\nZhorik — Project PM CLI\n'))
  await startMenu()
}
