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
