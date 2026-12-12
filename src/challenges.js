// Hidden tests are excluded from the UI, terminal, project exports and progress records.
// A local judge is suitable for practice, not a tamper-proof exam.
export const existing = [
  [
    'Easy',
    'Arithmetic',
    [
      ['1 2', '0 min/km'],
      ['0 5', 'Invalid'],
      ['120 3 1', 'Invalid'],
      ['  45   9 ', '5 min/km'],
    ],
  ],
  [
    'Medium',
    'Collections',
    [
      ['Rust RUST rust!', 'rust 2\nrust! 1'],
      ['Été été', 'été 2'],
      ['a\tb\nA', 'a 2\nb 1'],
    ],
  ],
  [
    'Medium',
    'Text',
    [
      ['X\nabc\n\nxX', '3: xX'],
      ['ß\nStraße', '1: Straße'],
      ['sun', ''],
    ],
  ],
  [
    'Hard',
    'Console apps',
    [
      ['T,1\nZ,999', '2 trips, 1000 km'],
      ['Oak,2,3\nA,-1\nC,0', '0 trips, 0 km'],
      ['a b , 8\n\n,5', '1 trips, 8 km'],
    ],
  ],
]
export function challenges(start) {
  const all = []
  function add(title, name, level, topic, after, brief, hint, cases, hidden, body, helpers = '') {
    all.push({
      title,
      name,
      level,
      topic,
      after,
      brief,
      hint,
      cases,
      hidden,
      starter: start + '    // Your solution goes here.\n}',
      solution: helpers + start + body + '\n}',
    })
  }
  add(
    'Seconds to clock',
    'clock',
    'Easy',
    'Arithmetic',
    1,
    'Read a nonnegative number of seconds up to one billion. Print hours, minutes and seconds as HH:MM:SS. Pad each field to at least two digits. Keep total hours even past midnight.',
    'An hour holds 3600 seconds. The minutes field uses only what remains after whole hours.',
    [
      ['65', '00:01:05'],
      ['3723', '01:02:03'],
    ],
    [
      ['0', '00:00:00'],
      ['86399', '23:59:59'],
      ['432000', '120:00:00'],
    ],
    `    let n: u32 = text.trim().parse().unwrap();
    println!("{:02}:{:02}:{:02}", n/3600, n/60%60, n%60);`,
  )
  add(
    'Streak tracker',
    'streak',
    'Easy',
    'Loops',
    2,
    'Given up to 10000 space-separated daily scores, find the longest uninterrupted run of strictly positive days. A zero or a negative score ends a streak. Print 0 for an empty log.',
    'Keep two numbers, the length ending here and the best length so far. Update the best on every positive day.',
    [
      ['1 2 0 3', '2'],
      ['-1 0', '0'],
    ],
    [
      ['', '0'],
      ['0 1 1 1', '3'],
      ['1 -2 4 8', '2'],
    ],
    `    let (mut best, mut now) = (0,0);
    for day in text.split_whitespace() {
        if day.parse::<i32>().unwrap() > 0 {
            now += 1;
            best = best.max(now);
        } else { now = 0; }
    }
    println!("{best}");`,
  )
  add(
    'Palindrome mirror',
    'mirror',
    'Easy',
    'Text',
    5,
    'Read a line. Ignore punctuation, whitespace and case. Keep Unicode letters and digits, using Rust lowercase conversion. Print YES if the resulting sequence of characters reads the same in both directions and NO otherwise. An empty sequence counts as a palindrome.',
    'Filter alphanumeric chars, lowercase them and compare an iterator with its reverse.',
    [
      ['A man, a plan, a canal: Panama!', 'YES'],
      ['Trail', 'NO'],
    ],
    [
      ['', 'YES'],
      ['Été', 'YES'],
      ['12312', 'NO'],
      ['a1a', 'YES'],
    ],
    `    let word: String = text.chars().filter(|c| c.is_alphanumeric())
        .flat_map(char::to_lowercase).collect();
    println!("{}", if word.chars().eq(word.chars().rev()) { "YES" } else { "NO" });`,
  )
  add(
    'First unique number',
    'unique',
    'Easy',
    'Collections',
    5,
    'Read whitespace-separated signed 32-bit integers. Print the first value in input order that occurs exactly once. Print NONE if no such value exists. Handle up to 100000 entries.',
    'Count occurrences in a hash map. Search the original sequence to preserve order.',
    [
      ['4 9 4 2', '9'],
      ['7 7', 'NONE'],
    ],
    [
      ['', 'NONE'],
      ['-2 3 2 3', '-2'],
      ['0', '0'],
    ],
    `    let values: Vec<i32> = text.split_whitespace().map(|s| s.parse().unwrap()).collect();
    let mut counts = std::collections::HashMap::new();
    for &x in &values { *counts.entry(x).or_insert(0) += 1; }
    for x in values {
        if counts[&x] == 1 { println!("{x}"); return; }
    }
    println!("NONE");`,
  )
  add(
    'Ticket office',
    'tickets',
    'Medium',
    'Console apps',
    12,
    'Read the initial seat count on the first line. Each following line is a request for a positive whole number of seats. Print OK followed by the new balance for a successful sale, or FULL followed by the unchanged balance if demand exceeds supply. All inputs fit u32. Protect the balance inside a struct.',
    'Construct a venue from the first line. Let a method check the subtraction before changing its field.',
    [
      ['5\n3\n3\n2', 'OK 2\nFULL 2\nOK 0'],
      ['0\n1', 'FULL 0'],
    ],
    [
      ['10', ''],
      ['3\n4\n1', 'FULL 3\nOK 2'],
      ['1\n1\n1', 'OK 0\nFULL 0'],
    ],
    `    let mut n = text.split_whitespace().map(|x| x.parse::<u32>().unwrap());
    let mut office = Office(n.next().unwrap());
    for request in n {
        let label = if office.sell(request) { "OK" } else { "FULL" };
        println!("{label} {}", office.0);
    }`,
    `struct Office(u32);
impl Office {
    fn sell(&mut self, n:u32)->bool {
        if let Some(left) = self.0.checked_sub(n) { self.0 = left; true }
        else { false }
    }
}
`,
  )
  add(
    'Bracket checker',
    'brackets',
    'Medium',
    'Algorithms',
    14,
    'For a line containing brackets and ordinary text, print VALID if (), [] and {} all close in the correct order. Ignore all other characters. An empty string is valid. Aim for linear time.',
    'Push the expected closer when an opener appears. A mismatch can end the search immediately.',
    [
      ['a([b])', 'VALID'],
      ['([)]', 'INVALID'],
    ],
    [
      ['{[]}', 'VALID'],
      ['(', 'INVALID'],
      [')', 'INVALID'],
      ['', 'VALID'],
    ],
    `    let mut stack = Vec::new();
    for c in text.chars() {
        match c {
            '(' => stack.push(')'), '[' => stack.push(']'), '{' => stack.push('}'),
            ')' | ']' | '}' => if stack.pop() != Some(c) { println!("INVALID"); return; },
            _ => {}
        }
    }
    println!("{}", if stack.is_empty() { "VALID" } else { "INVALID" });`,
  )
  add(
    'Sorted pair',
    'sorted_pair',
    'Medium',
    'Algorithms',
    14,
    'The first integer is the target. The remaining signed 32-bit integers are sorted in ascending order. Print YES when two different positions sum to the target, otherwise NO. Aim for linear time and avoid overflow.',
    'Store numbers in i64. Advance the left end when the sum is small and the right end when large.',
    [
      ['9 1 2 7 10', 'YES'],
      ['4 2', 'NO'],
    ],
    [
      ['4 2 2', 'YES'],
      ['0 -5 5', 'YES'],
      ['0', 'NO'],
      ['-2 2147483647 2147483647', 'NO'],
    ],
    `    let mut nums = text.split_whitespace().map(|s| s.parse::<i64>().unwrap());
    let goal = nums.next().unwrap();
    let a: Vec<_> = nums.collect();
    let (mut l, mut r) = (0,a.len());
    while r-l >= 2 {
        let sum = a[l]+a[r-1];
        if sum == goal { println!("YES"); return; }
        if sum < goal { l+=1; } else { r-=1; }
    }
    println!("NO");`,
  )
  add(
    'Task manager',
    'task_manager',
    'Medium',
    'Console apps',
    17,
    'Process one command per line. add TITLE appends a task. done N removes the one-based task if it exists. list prints remaining titles joined with a comma and space, or EMPTY. quit ends processing. Ignore invalid commands and empty titles. Positions are recalculated after each removal.',
    'Keep a vector of titles. Convert a user position with checked_sub and check the upper bound before remove.',
    [
      ['add tea\nadd buy milk\ndone 1\nlist', 'buy milk'],
      ['list\nquit\nlist', 'EMPTY'],
    ],
    [
      ['add A\ndone 0\nlist', 'A'],
      ['add X\nadd X\nlist\ndone 1\ndone 1\nlist', 'X, X\nEMPTY'],
      ['add\nlist', 'EMPTY'],
    ],
    `    let mut tasks = Vec::new();
    for line in text.lines().map(str::trim) {
        if line=="quit" { break; }
        if line=="list" {
            println!("{}", if tasks.is_empty() { "EMPTY".to_string() } else { tasks.join(", ") });
        } else if let Some(t)=line.strip_prefix("add ") { tasks.push(t.trim()); }
        else if let Some(i)=line.strip_prefix("done ").and_then(|s|s.parse::<usize>().ok())
            .and_then(|n|n.checked_sub(1)).filter(|&n|n<tasks.len()) {
            tasks.remove(i);
        }
    }`,
  )
  add(
    'Budget ledger',
    'budget',
    'Medium',
    'Console apps',
    6,
    'Read one signed amount in cents per line. Ignore blank lines. Skip invalid i32 amounts and count them. Starting at zero print the final balance, lowest balance including the initial zero, and number of invalid lines separated by spaces. Use i64 for totals.',
    'Maintain a running balance. Record the smaller of the old minimum and the updated balance.',
    [
      ['20\n-35\n10', '-5 -15 0'],
      ['x\n+7', '7 0 1'],
    ],
    [
      ['', '0 0 0'],
      ['2147483647\n1', '2147483648 0 0'],
      [' -2 \n\n2\ny', '0 -2 1'],
    ],
    `    let (mut balance,mut low,mut bad)=(0i64,0i64,0);
    for s in text.lines().map(str::trim).filter(|s|!s.is_empty()) {
        match s.parse::<i32>() {
            Ok(n)=>{ balance+=i64::from(n); low=low.min(balance); }
            Err(_)=>bad+=1,
        }
    }
    println!("{balance} {low} {bad}");`,
  )
  add(
    'LRU cache simulator',
    'lru',
    'Hard',
    'Algorithms',
    14,
    'The first number is the number of cache slots from 0 to 100. Each remaining word is a page request. Start empty. A hit refreshes that page. A miss inserts the page, evicting the least recently used page when full. Print hit and miss totals separated by one space. With zero slots every request misses.',
    'A VecDeque can keep the newest entry at the front. Remove a hit from its old position before pushing it to the front.',
    [
      ['2 a b a c b', '1 4'],
      ['1 a a a', '2 1'],
    ],
    [
      ['0 x x', '0 2'],
      ['2 a b b c b', '2 3'],
      ['3', '0 0'],
    ],
    `    let mut it=text.split_whitespace();
    let cap=it.next().unwrap().parse::<usize>().unwrap();
    let mut q=std::collections::VecDeque::new();
    let (mut hits,mut misses)=(0,0);
    for page in it {
        if let Some(i)=q.iter().position(|&p|p==page) { hits+=1; q.remove(i); }
        else { misses+=1; }
        q.push_front(page);
        q.truncate(cap);
    }
    println!("{hits} {misses}");`,
  )
  add(
    'Metro route',
    'metro',
    'Hard',
    'Algorithms',
    14,
    'First line contains station count N and edge count M. The next M pairs describe undirected links between stations numbered 0 through N−1. Print the minimum hops from 0 to N−1 or -1 if unreachable. N is 1 to 10000. All indices are valid.',
    'Build an adjacency list in both directions. Use a queue and mark the distance on first discovery.',
    [
      ['4 3\n0 1\n1 3\n0 2', '2'],
      ['3 1\n0 1', '-1'],
    ],
    [
      ['1 0', '0'],
      ['3 3\n1 0\n2 1\n2 0', '1'],
      ['4 3\n1 0\n1 2\n3 2', '3'],
    ],
    `    let mut nums=text.split_whitespace().map(|s|s.parse::<usize>().unwrap());
    let (n,m)=(nums.next().unwrap(),nums.next().unwrap());
    let mut g=vec![Vec::new();n];
    for _ in 0..m {
        let (a,b)=(nums.next().unwrap(),nums.next().unwrap());
        g[a].push(b); g[b].push(a);
    }
    let mut dist=vec![-1;n];
    dist[0]=0;
    let mut q=std::collections::VecDeque::from([0usize]);
    while let Some(v)=q.pop_front() {
        for &u in &g[v] {
            if dist[u]==-1 { dist[u]=dist[v]+1; q.push_back(u); }
        }
    }
    println!("{}",dist[n-1]);`,
  )
  add(
    'Change dispenser',
    'change',
    'Hard',
    'Algorithms',
    14,
    'First read a target from 0 to 10000, then up to 50 positive coin values. You can use each value any number of times. Print the minimum coin count for the exact target, or -1 if impossible.',
    'Track the best count for every smaller amount. Start at zero coins for zero, then try each possible last coin.',
    [
      ['6 1 3 4', '2'],
      ['7 2 4', '-1'],
    ],
    [
      ['0 3', '0'],
      ['11 5 2 1', '3'],
      ['13 20', '-1'],
      ['8 3 4 5', '2'],
    ],
    `    let mut nums=text.split_whitespace().map(|s|s.parse::<usize>().unwrap());
    let n=nums.next().unwrap();
    let coins:Vec<_>=nums.collect();
    let mut dp=vec![n+1;n+1];
    dp[0]=0;
    for i in 1..=n {
        for &c in &coins {
            if c<=i { dp[i]=dp[i].min(dp[i-c]+1); }
        }
    }
    if dp[n]>n { println!("-1"); } else { println!("{}",dp[n]); }`,
  )
  return all
}
