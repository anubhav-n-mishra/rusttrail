import React, { useState } from 'react'
import { projects } from './projects'
import { runtime, cargoZip } from './runner'
import { BookOpen, Database, Server, Monitor, ArrowRight, Download } from 'lucide-react'

const manifest = `[package]
name = "shelf"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8"
serde = { version = "1", features = ["derive"] }
tokio = { version = "1", features = ["macros", "rt-multi-thread", "net"] }
sqlx = { version = "0.8", features = ["sqlite", "runtime-tokio"] }
`
const files = {
  'main.rs': `use axum::{extract::{Path,State}, http::StatusCode as Status, response::Html, routing::{get,delete}, Json, Router};
use serde::{Deserialize,Serialize};
use sqlx::{SqlitePool,sqlite::SqliteConnectOptions};

#[derive(Deserialize)]
struct NewBook { title: String }
#[derive(Serialize)]
struct Book { id: i64, title: String }

fn clean(title: &str) -> Result<&str,Status> {
    let title = title.trim();
    if (1..=80).contains(&title.chars().count()) { Ok(title) }
    else { Err(Status::BAD_REQUEST) }
}

async fn list(State(db): State<SqlitePool>) -> Result<Json<Vec<Book>>,Status> {
    let rows = sqlx::query_as::<_,(i64,String)>("SELECT id,title FROM books ORDER BY id")
        .fetch_all(&db).await.map_err(|_| Status::INTERNAL_SERVER_ERROR)?;
    Ok(Json(rows.into_iter().map(|(id,title)| Book{id,title}).collect()))
}

async fn create(State(db): State<SqlitePool>, Json(input): Json<NewBook>)
    -> Result<(Status, Json<Book>), Status> {
    let title = clean(&input.title)?;
    let row = sqlx::query("INSERT INTO books(title) VALUES (?)")
        .bind(title).execute(&db).await.map_err(|_| Status::INTERNAL_SERVER_ERROR)?;
    Ok((Status::CREATED, Json(Book { id: row.last_insert_rowid(), title: title.to_owned() })))
}

async fn remove(State(db): State<SqlitePool>, Path(id): Path<i64>) -> Result<Status,Status> {
    let result = sqlx::query("DELETE FROM books WHERE id = ?")
        .bind(id).execute(&db).await.map_err(|_| Status::INTERNAL_SERVER_ERROR)?;
    if result.rows_affected() == 0 { Err(Status::NOT_FOUND) } else { Ok(Status::NO_CONTENT) }
}

#[tokio::main]
async fn main() -> Result<(),Box<dyn std::error::Error>> {
    let opts = SqliteConnectOptions::new().filename("shelf.db").create_if_missing(true);
    let db = SqlitePool::connect_with(opts).await?;
    sqlx::query("CREATE TABLE IF NOT EXISTS books (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL)")
        .execute(&db).await?;
    let app = Router::new()
        .route("/",get(|| async { Html(include_str!("index.html")) }))
        .route("/books",get(list).post(create))
        .route("/books/{id}",delete(remove))
        .with_state(db);
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    println!("Reading list on http://127.0.0.1:3000");
    axum::serve(listener,app).await?;
    Ok(())
}

#[test]
fn validation() {
    assert_eq!(clean("  Dune "), Ok("Dune"));
    assert!(clean("  ").is_err());
    assert!(clean(&"é".repeat(81)).is_err());
}`,
  'index.html': `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Reading list</title>
<style>
body{font:18px system-ui;background:#fff8eb;color:#262923;max-width:36rem;margin:5vh auto;padding:1rem}
form,li{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap;margin:.8rem 0}
input,button{padding:.7rem;border:1px solid #71442e;border-radius:.5rem;font:inherit}
button{background:#773312;color:white;cursor:pointer}
input{flex:1;min-width:0}
li{justify-content:space-between;overflow-wrap:anywhere}
</style>
<h1>Reading list</h1>
<form><label for="title">Title</label><input id="title" required><button>Add</button></form>
<p aria-live="polite"></p><ul></ul>
<script>
const form=document.querySelector('form'), field=form.querySelector('input')
const list=document.querySelector('ul'), message=document.querySelector('p')
async function request(path,options){
    const r=await fetch(path,options)
    if(!r.ok)throw Error('Request failed ('+r.status+')')
    if(r.status!==204)return r.json()
}
async function refresh(){
    const rows=await request('/books')
    list.replaceChildren()
    for(const row of rows){
        const item=document.createElement('li')
        item.textContent=row.title
        const button=document.createElement('button')
        button.textContent='Remove'
        button.onclick=async()=>{
            try{await request('/books/'+row.id,{method:'DELETE'});await refresh()}
            catch(e){message.textContent=e.message}
        }
        item.append(button)
        list.append(item)
    }
    message.textContent=rows.length+' books'
}
form.onsubmit=async event=>{
    event.preventDefault()
    const submit=form.querySelector('button')
    submit.disabled=true
    try{
        await request('/books',{method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({title:field.value})})
        field.value=''
        await refresh()
    }catch(e){message.textContent=e.message}
    finally{submit.disabled=false}
}
refresh().catch(e=>message.textContent=e.message)
</script>
</html>`,
}
const description =
  'Local single-user demo. Run cargo test, then cargo run. Open the printed loopback address. SQLite stores books in shelf.db. Do not expose the demo publicly without access controls.'
export default function WebLab({ app }) {
  const [name, type] = useState('Dune'),
    [log, history] = useState([]),
    [rows, save] = useState([]),
    [status, show] = useState('Ready'),
    [busy, work] = useState(false),
    [source, select] = useState('main.rs')
  const tabs = { ...files, 'Cargo.toml': manifest, 'Offline handler': projects[18].solution }
  async function send(cmd) {
    work(true)
    show('Compiling Rust…')
    try {
      const commands = [...log, cmd]
      const engine = await runtime()
      const res = await engine.run(projects[18].solution, { stdin: commands.join('\n') })
      if (res.failed) throw Error(res.stderr || 'Rust could not run.')
      const reply = res.stdout.trim().split('\n').at(-1)
      if (reply.startsWith('201 ')) {
        save([...rows, { id: reply.slice(4), name: name.trim() }])
        type('')
      }
      if (reply === '204') save(rows.filter((r) => cmd !== 'DELETE ' + r.id))
      show(reply === '400' ? '400 · Enter 1–80 characters' : reply)
      history(commands)
    } catch (e) {
      show(e.message)
    } finally {
      work(false)
    }
  }
  return (
    <section className="webLab panel block">
      <h3>
        <BookOpen />
        Reading list lab
      </h3>
      <div className={'flow ' + (busy ? 'working' : '')}>
        {[
          [Monitor, 'Form'],
          [Server, 'Rust'],
          [Database, 'Records'],
        ].map(([Icon, label], i) => (
          <React.Fragment key={label}>
            {i > 0 && <ArrowRight />}
            <div>
              <Icon />
              {label}
            </div>
          </React.Fragment>
        ))}
      </div>
      <p>
        Send a title through compiled Rust. The offline handler replays this session’s commands in
        memory. Inspect the full Axum and SQLite version below.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send('POST ' + name)
        }}
      >
        <input
          aria-label="Book title"
          value={name}
          onChange={(e) => type(e.target.value)}
          disabled={busy}
        />
        <button disabled={busy} className="primary">
          Add book
        </button>
      </form>
      <p role="status">{status}</p>
      {rows.map((r) => (
        <div className="between" key={r.id}>
          <span>
            {r.id} · {r.name}
          </span>
          <button disabled={busy} onClick={() => send('GET ' + r.id)}>
            Read
          </button>
          <button disabled={busy} onClick={() => send('DELETE ' + r.id)}>
            Remove
          </button>
        </div>
      ))}
      <details>
        <summary>Inspect the full project</summary>
        <p>{description}</p>
        <select aria-label="Project source" value={source} onChange={(e) => select(e.target.value)}>
          {Object.keys(tabs).map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <pre>{tabs[source]}</pre>
        <button className="secondary" onClick={() => cargoZip('shelf', files, description, manifest)}>
          <Download />
          Download full stack ZIP
        </button>
      </details>
      <a href="#project/18" className="textlink">
        Build the handler yourself <ArrowRight />
      </a>
    </section>
  )
}
