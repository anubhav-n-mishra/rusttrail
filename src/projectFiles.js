import { lessons } from './course'
const demo = {
  'main.rs': `mod list;
use std::io::{self, BufRead};

fn main() {
    let mut tasks = Vec::new();
    println!("Enter a task, list or quit");
    for line in io::stdin().lock().lines() {
        let Ok(text) = line else { break };
        match text.trim() {
            "quit" => break,
            "list" => list::show(&tasks),
            "" => continue,
            item => {
                tasks.push(item.to_owned());
                println!("Saved #{}", tasks.len());
            }
        }
    }
    println!("Goodbye!");
}`,
  'list.rs': `pub fn show(tasks: &[String]) {
    if tasks.is_empty() { println!("No tasks yet"); }
    for (i, item) in tasks.iter().enumerate() {
        println!("{}. {item}", i + 1);
    }
}`,
}
export function project(files, input = '') {
  return { active: 'main.rs', files, input }
}
export function initialWorkspace(s) {
  return {
    active: 'scratch',
    projects: {
      scratch: project({ 'main.rs': s.drafts.pad ?? lessons[1].code }, s.drafts.padInput ?? ''),
      todos: project(demo, 'Learn Rust\nlist\nquit\n'),
    },
  }
}
export function openWorkspace(app, id, code, input) {
  const workspace = app.s.workspace ?? initialWorkspace(app.s)
  const base = 'lab_' + id
  let name = base,
    i = 1
  while (Object.hasOwn(workspace.projects, name)) {
    if (workspace.projects[name].files['main.rs'] === code && workspace.projects[name].input === input)
      break
    name = base + '_' + i++
  }
  app.act({
    workspace: {
      active: name,
      projects: {
        ...workspace.projects,
        [name]: workspace.projects[name] ?? project({ 'main.rs': code }, input),
      },
    },
  })
  location.hash = 'playground'
}
