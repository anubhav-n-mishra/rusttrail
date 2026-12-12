const input = String.raw`use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
`
export const projects = [
  {
    title: 'Pace calculator',
    name: 'pace',
    after: 2,
    brief:
      'Read two positive whole numbers separated by spaces. The first is minutes and the second is kilometers. Print the whole minutes per kilometer, rounded down, followed by “ min/km”. Print “Invalid” if either number is zero or missing or the input is malformed.',
    hint: 'Use split_whitespace and parse::<u32>(). Check the denominator before division.',
    cases: [
      ['30 5', '6 min/km'],
      ['19 3', '6 min/km'],
      ['8 0', 'Invalid'],
      ['x', 'Invalid'],
    ],
    starter: input + '    // Parse the two numbers and print your answer.\n}\n',
    solution:
      input +
      `    let pair: Vec<_> = text.split_whitespace().collect();
    if let [a, b] = pair.as_slice() {
        if let (Ok(t), Ok(km)) = (a.parse::<u32>(), b.parse::<u32>()) {
            if t > 0 && km > 0 {
                println!("{} min/km", t / km);
                return;
            }
        }
    }
    println!("Invalid");
}`,
  },
  {
    title: 'Word counter',
    name: 'word_counter',
    after: 5,
    brief:
      'Count whitespace-separated words, ignoring case and keeping punctuation. Print one lowercase word and its count per line, ordered alphabetically. For empty input print nothing.',
    hint: 'A BTreeMap iterates in order. Use entry(word.to_lowercase()).or_insert(0) to initialize each count.',
    cases: [
      ['Oak elm oak', 'elm 1\noak 2'],
      ['z a a\nz', 'a 2\nz 2'],
      ['   ', ''],
    ],
    starter: input + '    // Count and display the words.\n}\n',
    solution:
      input +
      `    let mut counts = std::collections::BTreeMap::new();
    for word in text.split_whitespace() {
        *counts.entry(word.to_lowercase()).or_insert(0) += 1;
    }
    for (word, n) in counts {
        println!("{word} {n}");
    }
}`,
  },
  {
    title: 'Trail search',
    name: 'trail_search',
    after: 8,
    brief:
      'Build a text search tool. The first line is the search term. Print every later line that contains it, including its original case and a one-based line number starting after the search term. Match case-insensitively. An empty term gives no matches.',
    hint: 'Bind text.lines() to a mutable iterator. Call next() once and then enumerate the remaining lines. Compare lowercase versions.',
    cases: [
      ['pine\nLake\nPine pass\nred pine', '2: Pine pass\n3: red pine'],
      ['oak\nElm', ''],
      ['\nOak', ''],
      ['a\nA', '1: A'],
    ],
    starter: input + '    // Search the lines.\n}\n',
    solution:
      input +
      `    let mut lines = text.lines();
    let query = lines.next().unwrap_or("").to_lowercase();
    if query.is_empty() { return; }
    for (i, line) in lines.enumerate() {
        if line.to_lowercase().contains(&query) {
            println!("{}: {line}", i + 1);
        }
    }
}`,
  },
  {
    title: 'Trail log',
    name: 'trail_log',
    after: 11,
    brief:
      'Write a complete CLI from a blank file. Read standard input until EOF. Each nonblank line is a nonempty place, a comma and a whole number of kilometers from 1 to 1000. Trim each field. Skip blank lines and report invalid records on standard error with their original line number. Print “N trips, K km” even for a single trip. Checks compare standard output. Inspect error messages separately.',
    hint: 'Build a Trip struct, parse one record into a Result, then aggregate with report. Read the whole input using std::io::Read. Put assertions for boundary values in a test module.',
    cases: [
      ['Lake,4\nBad,x\nRidge,7', '2 trips, 11 km'],
      ['', '0 trips, 0 km'],
      [' ,3\nCoast, 1000\nHill,0\nRock,1001', '1 trips, 1000 km'],
      ['A,1\n\nA,1\nB,2,3', '2 trips, 2 km'],
    ],
    starter: '',
    solution: String.raw`use std::io::{self, Read};

struct Trip { name: String, km: u32 }

fn parse(row: &str) -> Result<Trip, &'static str> {
    let (name, raw) = row.split_once(',').ok_or("missing comma")?;
    let name = name.trim();
    if name.is_empty() { return Err("missing place"); }
    let km = raw.trim().parse().map_err(|_| "bad number")?;
    if !(1..=1000).contains(&km) { return Err("out of range"); }
    Ok(Trip { name: name.to_owned(), km })
}

fn report(text: &str) -> (usize, u64) {
    let (mut count, mut total) = (0, 0);
    for (i, row) in text.lines().enumerate() {
        if row.trim().is_empty() { continue; }
        match parse(row) {
            Ok(trip) => {
                count += 1;
                total += u64::from(trip.km);
            }
            Err(e) => eprintln!("Line {}: {e}", i + 1),
        }
    }
    (count, total)
}

fn main() -> io::Result<()> {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text)?;
    let (count, total) = report(&text);
    println!("{count} trips, {total} km");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn limits() {
        assert_eq!(parse(" Lake ,1").unwrap().name, "Lake");
        assert!(parse("Lake,0").is_err());
        assert!(parse("Lake,1001").is_err());
    }
    #[test]
    fn mixed() {
        assert_eq!(report("A,1\nBad\nA,2"), (2,3));
    }
}`,
  },
]
import { existing, challenges } from './challenges.js'
projects.forEach((p, i) => {
  const [level, topic, hidden] = existing[i]
  Object.assign(p, { level, topic, hidden })
})
projects.push(...challenges(input))
function webProblem(title, name, topic, after, brief, hint, cases, hidden, body) {
  projects.push({
    title,
    name,
    topic,
    after,
    brief,
    hint,
    cases,
    hidden,
    starter: input + '    // Implement your handler.\n}',
    solution: input + body + '\n}',
    level: 'Medium',
  })
}
webProblem(
  'Route a request',
  'router',
  'HTTP',
  18,
  'Read one method and path separated by whitespace. For /books return 200 on GET, 201 on POST and 405 on any other method. Return 404 for unknown paths and 400 for a missing or extra field. Comparisons are case sensitive.',
  'Match the field count first, then the route, then the method.',
  [
    ['GET /books', '200'],
    ['POST /books', '201'],
    ['GET /', '404'],
  ],
  [
    ['PATCH /books', '405'],
    ['GET', '400'],
    ['get /books', '405'],
    ['GET /books 3', '400'],
  ],
  `    let fields: Vec<_> = text.split_whitespace().collect();
    println!("{}", match fields.as_slice() {
        ["GET","/books"] => 200, ["POST","/books"] => 201,
        [_,"/books"] => 405, [_,_] => 404, _ => 400
    });`,
)
webProblem(
  'The next page',
  'pagination',
  'SQL',
  19,
  'The first two numbers are a cursor and a page size. The rest are unique book IDs in any order. All are unsigned 32-bit numbers. Print the smallest IDs strictly greater than the cursor in ascending order, up to the requested size. Use one space between IDs. Print an empty line for an empty page.',
  'Filter before taking a page. Sort the remaining IDs numerically.',
  [
    ['4 2 12 7 4 9', '7 9'],
    ['2 3 1 3', '3'],
  ],
  [
    ['4 2 1 2 4', ''],
    ['0 0 1 5', ''],
    ['0 3 22 1 10', '1 10 22'],
  ],
  `    let mut fields = text.split_whitespace().map(|x| x.parse::<u32>().unwrap());
    let cursor = fields.next().unwrap();
    let limit = fields.next().unwrap() as usize;
    let mut ids: Vec<_> = fields.filter(|&x| x>cursor).collect();
    ids.sort_unstable();
    println!("{}", ids.into_iter().take(limit).map(|x| x.to_string()).collect::<Vec<_>>().join(" "));`,
)
webProblem(
  'Reading list API',
  'shelf',
  'Full stack',
  20,
  'Process one request per line. POST followed by a space and a title assigns a new increasing ID from 1 and prints 201 plus the ID. Trim the title. Reject empty titles or more than 80 Unicode scalar values with 400. GET followed by an ID prints 200 plus the title, or 404 if absent. DELETE and an ID returns 204 if removed or 404 if absent. Invalid requests or IDs outside unsigned 32-bit decimal digits return 400. Use one space after a status when returning data. Never reuse an ID.',
  'Use a map keyed by an integer and a separate counter. Split each line only at the first space.',
  [
    ['POST Dune\nGET 1\nDELETE 1\nGET 1', '201 1\n200 Dune\n204\n404'],
    ['POST The Sea\nGET 1', '201 1\n200 The Sea'],
  ],
  [
    ['POST    \nGET x\nPATCH 1', '400\n400\n400'],
    ['POST A\nDELETE 1\nPOST B\nGET 2', '201 1\n204\n201 2\n200 B'],
    ['POST ' + 'é'.repeat(81) + '\nDELETE 0', '400\n404'],
    ['GET +3\nPOST   Tea   \nGET 1', '400\n201 1\n200 Tea'],
  ],
  `    let mut db = std::collections::HashMap::new();
    let mut next = 1u32;
    for line in text.lines() {
        let (op, arg) = line.split_once(' ').unwrap_or(("", ""));
        let arg = arg.trim();
        let id = arg.parse::<u32>().ok().filter(|_| arg.bytes().all(|b| b.is_ascii_digit()));
        match (op,id) {
            ("POST",_) if (1..=80).contains(&arg.chars().count()) => {
                db.insert(next,arg);
                println!("201 {next}");
                next += 1;
            }
            ("GET",Some(id)) => match db.get(&id) {
                Some(title) => println!("200 {title}"),
                None => println!("404"),
            },
            ("DELETE",Some(id)) => println!("{}", if db.remove(&id).is_some() {204} else {404}),
            _ => println!("400"),
        }
    }`,
)
