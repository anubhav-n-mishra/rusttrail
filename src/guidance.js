// One guided trace and a source token to reconstruct for each stable lesson ID.
export const guidance =
  `Follow your first two instructions§main§Imagine writing a display for a train station. You want the platform number to appear before the departure time. The computer has no idea which line is more important. You decide the order. In the example, start at the opening brace, follow the first print, then the second, and stop at the closing brace. Try changing only the words inside the quotes first. If your new sentence appears, you have already edited, compiled and run a program.
Build a greeting from punctuation§println!§Read the example aloud as “define the starting function, then print this message.” The outer braces belong to the function. The smaller parentheses after the exclamation mark belong to the print operation. Everything between the double quotes is data, including the comma. Change the comma inside the string and you change the greeting. Remove a quote and you change the grammar. That difference is worth experimenting with.
Predict where the line ends§print!§Start with an empty output panel. The first operation writes Distance and a space, leaving the cursor there. The next format string has two slots separated by one space. The number fills the first slot, km fills the second, then the cursor moves down. If your result has two spaces, inspect the literal characters before blaming the formatter.
Choose the right tool for each step§fn§Think of three layers. Rustup selects a toolchain, Cargo organizes the package, and rustc checks and translates source. In a terminal, run cargo new hello once. That creates a folder. Run cd hello to make it your current folder. From then on, edit src/main.rs and run cargo run repeatedly. Creating a fresh package for every change would throw away the benefit of one working folder. Here the editor takes care of compilation.
Read the error from the underline outward§i32§Change the unquoted number to "3". In the error, expected i32 describes the promise made after count, while found &str describes the text you supplied. Ask which one the rest of the program needs. For arithmetic, keep the integer. For a label like "003", keep text so the leading zeros survive. The same diagnostic can lead to two sensible fixes.
Track one value as it changes§mut§Picture one row on a hiking log. When you write 2, that row has a starting value. The update reads 2, adds 1 and replaces the value with 3. The print reads the new value. Removing mut makes that replacement illegal. If you only needed a second value for tomorrow’s forecast, a separate binding would keep today’s distance intact.
Distinguish a new binding from a reassignment§len()§Inside the nested block, evaluate the right side first. At that moment name still means the string fern. Its byte length is 4. The new binding hides the string while you compare 4 with the limit. On leaving the block that binding disappears, so the last print sees fern again. Reassignment could never change the original text binding into a number.
Choose a numeric representation§checked_add§Dividing seven biscuits equally between two people gives three whole biscuits each and one left over. Dividing seven liters gives three and a half each. The operator is the same but the types choose the calculation. Converting the result of integer division afterwards gives 3.0 because the fraction is already gone. The last line tries 256 in a byte and reports absence instead of pretending that it fits.
Count what the program actually measures§chars()§The first three letters of café take one UTF-8 byte each. The final é here takes two. A file upload limit usually cares about all five bytes. An exercise asking how many scalar values were entered needs four. Even that can differ from what a reader calls a single letter when combining marks are present. Choose the measurement before picking the method.
Read a condition from left to right§&&§For four people, the left side succeeds, so division runs. Twelve divided by four reaches the threshold of three. Now imagine an empty group. The first check fails and there is no useful share to calculate. Reversing the comparisons would attempt the dangerous division before checking the group size. Short-circuiting is part of the program’s behavior.
Find the difference between position and index§get(3)§Write the positions 1, 2, 3 over the readings and the indices 0, 1, 2 underneath. Day two is index one. The request for index three is asking for a fourth day that does not exist. get lets you handle this absence without a panic. The tuple follows another rule because its fields may have different types and are selected with a dot.
Trace a function call and return§-> i32§Pause at distance(2, 4). The first argument becomes hours and the second becomes speed for this call. The function produces 8, then control resumes inside the print operation with 8 in place of the call. You can check your understanding by computing two different journeys and adding the results. A function communicates through its inputs and its return value even if it never prints.
Locate the semicolon that changes the answer§base + 2§The inner let statement is finished, so it has a semicolon. The next line contributes 10 to the enclosing block. The semicolon after the closing brace finishes the outer let. Those are three different positions. Add a semicolon immediately after the 2 and rustc will tell you that the block no longer supplies a number.
Test a boundary deliberately§else if§Make a tiny table with temperatures −1, 0, 9 and 10. The coat rule accepts only the first. The jacket comparison would also accept −1, but that value has already left through the first branch. This is why branch order matters. If your code ever assigns two labels to one temperature, check whether you used separate if statements accidentally.
Separate the two loops§1..=4§The running total after the four additions is 1, 3, 6, 10. Only then does the second loop start. Its successive totals are 9, 8, 7. The condition is false at 7, so it exits. If the first loop ended at 3, the second loop would run zero times. A while loop always needs a case where it can stop.
Follow a skipped iteration§continue§Increment before checking anything. Values one and two jump straight back to the top. Three reaches the remainder test but has remainder one. Four has remainder zero, so break carries four out of the loop. Move the increment below continue and the small values could trap you forever. Use Stop if you try that experiment.
Unwind a small call stack§return 0§Take a sheet of paper and leave three spaces for unfinished additions. The calls wait for 3 + ?, then 2 + ?, then 1 + ?. At zero there is a concrete answer. Fill the spaces backwards with 1, 3 and 6. If you find recursion confusing, write down both the inputs on the way in and the results on the way out.
Draw the lifetime of each allocation§String::from§The outer String owns ridge. Entering the inner block creates a second owner for lake. Printing reads both without taking either away. At the inner closing brace lake loses its owner, and its buffer can be freed. The second print still works for ridge. This explains why moving the declaration of extra outside the block would also change its cleanup point.
Trace the owner, not just the spelling§clone()§After the first assignment, draw one arrow from a to the text map. After the move, erase that arrow and draw it from b. Only the clone deserves a second box of bytes. The integers work differently because their bits can be copied and neither needs to free an allocation. If two parts of the program just need to read the same text, two shared references are cheaper than a clone.
Choose the smallest input a function needs§&str§The job of show is to measure text. It never appends, replaces or stores the input. Asking for a slice communicates that small requirement and works with both a literal and an owned String. The caller lends access for the call and keeps the buffer. A signature taking String would force the caller to surrender ownership or pay for a copy.
Change a value through a reference§*n§When advance receives n, it receives access to step rather than a fresh integer. The star follows that access to the original value. The addition changes the caller’s 2 to 3. After the call, the exclusive borrow has finished and printing step is allowed again. A second call creates a fresh, nonoverlapping borrow.
Check the units on slice boundaries§get(..1)§The number slice starts at index one and ends just before three, keeping 4 and 5. The text slice uses bytes. Byte position one is in the middle of é, so the checked operation returns None. Position two is a legal boundary. To take a first letter without doing byte arithmetic, ask chars().next() for a scalar value.
Identify which owner limits a result§<'a>§Suppose one candidate is a local String created inside a small block. Even when you know the other candidate is longer, the function signature lets either one win. You cannot keep its borrowed answer after the smaller scope ends. Use it within the common scope or make an owned copy there if you really need to keep it.
Group fields that change together§struct§The name and distance describe one hike. The initializer moves the String into the new instance while setting km to four. Changing km later leaves the name alone. This is easier to extend than two parallel arrays where removing an entry from one collection can leave the names and distances out of sync.
Decide what each method may do§&mut self§The constructor cannot borrow a trip because the trip does not exist yet. It constructs one. walk needs exclusive access to update the distance. total only reads, so a shared borrow suffices. If total instead consumed self, a simple progress display would prevent you from walking again with the same trip.
Follow the data into a match arm§Action::Walk§An action with a distance makes sense for walking. A rest needs no distance at all. The enum lets you express this rule directly. The walking arm extracts three, multiplies by two and produces six. The rest arm never has to guess whether a missing distance means zero or an error.
Handle absence without inventing a value§None§The two stops have indices zero and one. Index two is missing, so the fallback message is printed. The first stop exists, so the later fallback is unused. Returning an empty label for every missing stop would make a real empty label indistinguishable from a missing record.
Follow the path where matching fails§else§Start with the call that passes None. The pattern cannot produce a name. The failure block greets a guest and returns, so later code never sees an uninitialized name. In the second call the match succeeds and only the personalized greeting runs. Try explaining which line would be unsafe if return disappeared.
Check the most specific case first§if x == y§The origin also lies on the diagonal. Both descriptions could be true, so the earlier arm establishes the precedence. For the input (3, 3), the first pattern fails, the next pattern binds both numbers and its guard succeeds. A general arm placed before a more precise one can make the latter unreachable.
Follow the changing length of a vector§pop()§The vector starts with length two. One push takes it to three. The loop borrows each element and leaves the length alone. The pop then returns the last value wrapped in Some and reduces the length to two. The allocation may still have room for more items. Length describes valid elements, not reserved space.
Track views and owned text§trim()§The original buffer begins with two spaces. Appending changes that buffer. Trimming only changes which part of it the next operation sees. The formatted title is a new allocation, so later edits to line will not rewrite it. Try surrounding line with brackets in a print to make otherwise invisible spaces visible.
Walk a frequency table by hand§or_insert(0)§The first fir creates a zero count, then increments it to one. Oak gets a separate slot. The next fir finds the existing slot and increments one to two. Calling insert with one on every visit would keep resetting the count. The result would tell you presence but lose frequency.
Check the members of both sets§intersection§The first set contains 1, 2 and 4 even though 2 appeared twice. The second contains 2, 4 and 6. Ask of each number whether both sides contain it. Only 2 and 4 qualify. A tree visits them in sorted order, which makes test output repeatable.
Interpret an unsuccessful binary search§dedup()§After sorting, the two nines touch. Removing adjacent repetitions leaves 2, 4 and 9. Five would fit at index two before nine. Err(2) therefore tells you both that the value was absent and where to insert it. Inserting into the middle of a vector still moves later values even when the search was fast.
Match success and failure separately§Err(e)§The token 8 parses and can be doubled. The minus sign in −2 is incompatible with the unsigned target. The letter x cannot start an integer either. Both failures report a reason and let the loop continue. For a production version test an input near the u32 limit too, since parsing successfully does not guarantee doubling will fit.
Trace an early return§ParseIntError§With two valid numbers both parses finish and their widened values add to seven. In the next call the first conversion fails, so the second conversion and the addition are skipped. The question mark is useful here because the helper cannot decide whether the user should retry, skip a row or cancel the whole job.
Translate a low-level failure into a useful message§map_err§A bad digit is a parsing problem. The value 120 is a perfectly good integer that violates a separate business rule. Distinguishing them lets a form offer different advice. Test 100 and 101 to see whether the upper limit belongs inside the accepted range.
Distinguish a line from a number§read_line§The input arrives as bytes of text, including the line ending. Reading succeeds even if those bytes say hello. Only the later parse decides whether this is a distance. The example treats an empty input as invalid. A repeated prompt must also stop at end of input so it does not ask forever.
Use an in-memory file to test one line at a time§Cursor§The byte stream contains two newline characters. The lines adaptor yields fern and oak with the terminators removed. Each item is still a Result because a real reader could fail halfway through. Code that accepts a BufRead can use exactly the same processing logic with a file, terminal or test buffer.
Follow a type parameter through a call§Pair<T>§For the first call, substitute i32 for every T in your head. Both fields and both sides of the function now have concrete types. The implementation only rearranges values. It can do that with non-Copy Strings too because it moves the fields out of the original pair instead of duplicating them.
Separate the requirement from the default behavior§trait§Describe promises that an implementation will supply a name. The provided describe body can therefore call name without knowing any fields. Hill returns a slice of its stored String. Add a second type using a literal name to prove the default behavior depends only on the contract.
Read the bounds as permissions§Ord + Display§The comparison needs ordering. Printing needs a display representation. Remove either bound and the compiler cannot justify the corresponding operation for every possible type. Choosing Ord also excludes ordinary floating point values because NaN cannot be placed in their usual total order.
Choose a uniform element type§dyn Display§One item refers to text and the other to a number. The array still has a single element type because both entries are references to the same interface. A loop can print each one without knowing the underlying layout. This is one of Rust’s object-oriented features.
Distinguish the input type from the item type§I::Item§The function first receives a range, while next returns a single element of that range. The input type and output item type therefore describe different things. Replace the range with an iterator of letters and the same function will produce an optional char. No separate overload is necessary.
Watch the environment change§mut tick§Before the first call count is zero. The closure borrows it mutably, adds one and returns one. It keeps access to the same count, so the next call returns two. A separate closure with its own fresh count would start over. This is state stored outside the parameter list.
Trace one item through each adaptor§collect()§One fails the even check. Two passes and becomes four. Three fails. Four passes and becomes sixteen. The collected vector holds only the successful transformations. The original vector can still be printed because iter borrowed it and copied duplicated each integer. A consuming iterator would change that ownership story.
Pair values before accumulating§zip§Read the pairs as quantity and unit price. Their contributions are 2, 8 and 18. Starting at zero, the accumulator becomes 2, then 10, then 28. If the price list were shorter, zip would silently leave some quantities unpriced. Validate equal lengths when that would be an error.
Draw the last link first§Box::new§Start with End. Put a box around it and point to it from a node carrying four. The node has a fixed-size pointer even if the next node leads to a much longer list. During the sum, End contributes zero and the waiting node adds four. Box solves the layout problem, while End supplies a stopping condition.
Count handles separately from the stored value§Rc::clone§The shared allocation holds one counter initialized to one. Creating b gives you a second owner of that same counter. Updating through b changes what a will see. One print reports the data, three. The other reports the number of owners, two. Confusing these counts is a common reason for unexpected sharing.
Find the public boundary§pub fn§The small step helper belongs to trail. The public round_trip operation can use it, while callers outside the module do not depend on the helper’s name. Tomorrow you could inline the calculation or rename step without touching main. Visibility is a tool for keeping future changes local.
Decide when to split a package§mod§A module works well for code that evolves with one executable. A separate package is useful when several binaries share a versioned library or have different dependency sets. The small doubling function could live in either place. Start with a module and extract it once the benefits justify managing an additional manifest.
Choose tests that would catch a real mistake§assert!§Two correct-looking rules disagree exactly at age twelve. Testing only eleven and thirteen would let the wrong comparison slip through. Write the boundary case first and make it fail on purpose. Once it passes, keep it as a regression test so the next change cannot quietly undo the fix.
Trace the intermediate value without changing it§dbg!§The arithmetic receives 119 on one call and 120 on the next. dbg! echoes those inputs to the diagnostic stream and gives the original values back to the division. The assertion stays silent if it passes. Only the final print contributes to standard output, so diagnostic lines need to be read separately.
Pick a policy before overflow happens§saturating_add§The mathematical answer is 260. A byte cannot store it. A checked operation reports failure, a saturating operation stops at 255, and a wrapping operation cycles back to four. A color adjustment might prefer saturation. A billing total should flag the error so a caller can recover or use a wider representation.
Separate moving a capture from calling a closure§move§Ownership of the vector transfers into the closure when it is created. The call then borrows that captured vector to add its elements. Moving the capture does not automatically mean the closure is callable only once. That depends on what the body does with it. Here you can call it again.
Find the line that releases the lock§lock()§Cloning the Arc creates a second handle to the same mutex. Entering the block claims the lock. The guard lets you change the integer until its closing brace. Only then does the final print take the lock again. Keep slow work outside that block so other workers do not spend unnecessary time waiting.
Trace the first poll§.await§Creating job describes a computation but has not doubled anything yet. During polling, twice immediately yields sixteen, so the outer operation adds one in the same poll. A network request could instead yield Pending. A real executor would wait for a wake before trying again, allowing unrelated tasks to proceed.
Expand a macro once by hand§$x:expr§For the supplied expression the expanded block first computes 3 + 4 and saves seven. It then adds the saved value to itself. Imagine the argument instead read the next item from an iterator. Writing the argument expression twice would consume two different items, while the local binding keeps a single evaluation.
Keep invalid indices explicit§copied()§The input has two elements so only zero and one are valid indices. A request for nine yields None. A valid request returns a borrowed byte, and copied turns that into an owned byte. The caller can keep the answer even if the source buffer is dropped. There is no reason to use raw pointers for this job.
Translate the brief into examples§enumerate()§Write the expected summary before the parser. A file with two good rows and one bad row still has two good trips. The bad row’s number matters because someone must find it in the original data. Enumerate the original input, then skip blanks. Testing this order now avoids a confusing bug later.
Decide what belongs in a valid record§ok_or§Follow the Lake row. First separate the fields, then trim the name, then parse and bound the distance. Only after those checks do you own the final name. The next line in main assumes that the sample is valid. Replace unwrap with a match before using arbitrary input.
Separate useful output from diagnostics§eprintln!§The valid rows add four and seven. The bad row contributes neither a trip nor distance. Its diagnostic goes to the separate error stream. This matters when another program reads your summary, because that program can depend on one predictable output line even if the human needs to see a warning.
Build a repeatable acceptance test§read_to_string§The example counts input lines as a first integration check. A count of three proves that the whole transcript arrived. It does not prove that the parser is correct. Connect your report function, then verify that only two of those lines contribute to the summary. Keep both tests because they diagnose different failures.
Plan a small release you can explain§expected§The last snippet describes expected results rather than computing them. Turn every example into an assertion against your own implementation. Then try a new case without looking at the reference solution. When you can explain the input rules, change one safely and run the same checks again, you have practiced the entire development loop.
Same answer, three designs§record§Compare the loop’s local total with meter.km after every ride. Both visit 2, 7 and 10. The iterator version hides those intermediate states. Which would you choose if you needed to display the distance after each ride?
Prove that a failed sale preserves state§checked_sub§With two seats left, subtracting three fails. The question mark exits before the assignment. To test the invariant, try buying exactly two after the failed sale. If that succeeds, the failed operation did not corrupt the counter.
Find the responsibility of each type§meter.add§The bike decides whether travel is allowed. The odometer only adds distance. A test for a locked bike belongs to Bike, while a test for addition belongs to Odometer. Keeping those questions separate makes failures easier to locate.
Trace dispatch at checkout§dyn Fare§Read the values in cart order. The first method call selects the regular price of 100 and the next two select 60 each. Changing Student’s implementation changes both discounts without editing the checkout loop.
Enumerate the legal transitions§Event::Submit§Draw three circles and two arrows. The first approval has no matching arrow from Draft, so the state stays unchanged. The second approval starts from Review and can follow the arrow to Public.
Follow a value as its type changes§Reviewed§Both stages contain the same String representation, yet only the later one offers publish. The compiler can reject a missing review step even before the program has a real post to process.
Notice the unit conversion§Cents§The alias still lets an integer pass through unchanged. Wrapping the product creates a distinct price. Keeping the conversion in just one function makes it easy to update the exchange rate later.
Separate conversion errors from business errors§try_from§The value zero fits in a u8 but violates the level rule. The value 300 fails before reaching that rule. A caller can now give specific advice about what to change.
Locate the first bad field§from_str§The literal contains a leading space. Trimming each coordinate makes the x conversion succeed. For a string with two commas the remaining y contains an extra comma and fails independently.
Format a remainder with leading zeros§02§Divide 305 by 100 for the whole units, then take the remainder for cents. Formatting five as 05 preserves the place value. Without the zero a reader might interpret 3.5 as three units and fifty cents.
Match coordinates by position§rhs.1§Add the horizontal changes first, then the vertical changes. A downward change is negative, so the vertical component drops from five to four. The result type still describes a displacement.
Resolve the two possible methods§Shout§Both implementations can label the same integer. Choosing the Badge trait uses its default square brackets. Choosing Shout adds an exclamation mark. The fully qualified form tells the compiler exactly which contract to apply.
Shrink the search window§lo += 1§The first pair gives 12, so eleven is too large. One plus seven is too small. Three plus seven succeeds. Returning indices instead of values preserves which two entries were selected.
Trace the mismatched brackets§stack.pop()§After an opening parenthesis and square bracket, the expected square closer is on top. A closing parenthesis at this point fails immediately. An empty stack at the end cannot repair this earlier mismatch.
Rotate the queue once§push_back§The queue begins with mail at the front. Moving the front item to the back leaves print first, then save, then mail. Repeating the rotation three times returns to the original order.
Read the priority rule§Reverse§The first pop selects two even though fifteen was inserted first. The ordering comes from comparing priorities. A queue ordered by arrival would give a different answer.
Build one layer at a time§push_back§Zero discovers one and two. One discovers three. Two sees three again, but the existing distance stops a duplicate visit. The isolated vertex never enters the queue.
Write down the recurrence§checked_add§Start at one and one. The next totals are two, three, five and eight. Each pair replaces the earlier one. You can extend the sequence without remembering how the very first steps were taken.
Follow the borrowed bytes§Header<'_>§The colon ends the key. The view still refers to the original buffer, so even a tiny five-byte name can require retaining a large input string. Copying can be worthwhile for long-lived records.
Translate relative indices§split_at_mut§The left slice starts at zero and the right at two. The addition touches the original index one. Doubling the first value of the right slice touches index two. The final print happens after both borrows finish.
Identify the allocation path§Borrowed§Both displayed words are rust. The boolean distinguishes how each was obtained. Only the capitalized input required fresh storage. The difference matters in a pipeline handling many already-clean strings.
Predict the cleanup order§drop(first)§The explicit release happens before working. The second guard survives until the end. If you remove the explicit release the later declaration is cleaned up first when the block ends.
Account for every byte§align_of§One byte stores the tag. Three padding bytes place the next field at offset four on this target. Four more store the size. The second line encodes the independent value 258 as one high byte and two in the low byte.
Share one counter safely§Cell§Two calls through different references reach the same interior value. Each increment reads a copy and writes back its successor, leaving no live reference to the previous contents.
Advance the state yourself§next§The first call returns three and stores two. Collect drives the remaining calls until the zero state signals completion. A second fresh Countdown would start over.
Trace the stopping condition§try_fold§The first token supplies four. The second cannot become a number. That token has already left the iterator, so a later next retrieves the third. A fold can stop before the source is exhausted.
Supply behavior as a parameter§fn(i32)§Both calls pass four as data. Changing only the function changes the result from sixteen to five. A capturing closure would add another piece of data that the pointer alone cannot store.
Observe channel closure§drop(tx)§The first receive returns a queued value. The next sees an empty queue and an open sender. After releasing that sender no new values can arrive. This lets a receiver stop without a special sentinel message.
Distinguish observation from update§fetch_add§The returned value is five even though the next load reads six. Think of allocating unique ticket numbers. The counter advances while each caller receives the old number as its ticket.
Follow the pending flag§wake_by_ref§During the first poll the flag changes to true before a wake is requested. The next poll sees that flag and supplies seven. The driver here explicitly performs both polls, so the no-op waker is sufficient for this demonstration.
Separate the verb from the title§strip_prefix§Removing the prefix leaves buy milk intact. An add with no following title fails. The list command needs no title and is recognized directly before the general branch.
Find the missing newline§flush()§The prompt ends in a space. Flushing sends it before the blocking read. After the greeting, the next prompt appears and quit ends the loop, so there is no second greeting.
Capture exactly what a user sees§writeln!§The program writes TEA and one newline into the buffer. Quit stops processing early. If coffee appears, the loop is checking the stop command too late or ignoring it.
Verify that text survives encoding§split_once§The stored line has a tab between the number and the title. Debug formatting makes that invisible character visible. Only the first separator has structural meaning, so a later tab can survive inside the title.
Choose a stable module interface§pub fn§Main knows the name cents and its signature. It does not know how the price is calculated. Replacing the inline module with a separate file leaves that boundary intact.
Test the inputs users will get wrong§checked_sub§The invalid index zero fails before conversion. The first valid position maps to zero. An index equal to the length maps to the last valid slot. A larger input is rejected by the second check.`
    .split('\n')
    .map((row) => {
      const [title, token, explain] = row.split('§')
      return { title, token, explain }
    })
for (const [title, token, explain] of [
  [
    'Read a request line',
    'split_whitespace',
    'POST, /books and HTTP/1.1 occupy three different slots. A method change selects a new arm even though the resource stays the same.',
  ],
  [
    'Find the failing boundary',
    'strip_prefix',
    'Seven passes both tests. The letter x reaches the parser and fails. Three passes parsing but misses the record.',
  ],
  [
    'Move from types to rules',
    'trim()',
    'Removing spaces leaves four letters in the first case and zero in the next. Both inputs were valid strings. Only one is a usable title.',
  ],
  [
    'Keep one shared collection',
    '&mut self',
    'After create returns, the exclusive borrow ends. The read-only list can now observe exactly one stored value.',
  ],
  [
    'Repeat a write safely',
    'or_insert',
    'The first key creates one entry. The second request returns the stored id. The third uses that key with another title, so it conflicts.',
  ],
  [
    'Keep identity stable',
    'sort_by_key',
    'Arrival moves first but keeps id 12. UI lists should use that id as the key when the order changes.',
  ],
  [
    'Track one record',
    'get_mut',
    'The map lends the title for an edit. Removal then hands the edited title back. A second removal has no value left.',
  ],
  [
    'Keep unmatched data',
    'copied()',
    'The lookup returns a reference to an author name. copied takes the inner string slice. The fallback covers the absent author 9.',
  ],
  [
    'Delay the commit',
    'checked_sub',
    'For the first request the tentative count reaches zero but the assignment never runs. The second succeeds and the third sees zero.',
  ],
  [
    'Advance a page',
    'partition_point',
    'Two ids are at most four. Index two holds seven, the first item after the cursor. Nine is the next cursor.',
  ],
  [
    'Render text faithfully',
    'replace',
    'Escaping the original ampersand first prevents an accidental second pass over the ampersands introduced by later replacements.',
  ],
  [
    'Render one state at a time',
    'View::Failed',
    'Failure prompts a retry. The last state carries the number needed for a success message.',
  ],
  [
    'Reduce events into state',
    'saturating_sub',
    'The first removal stays at zero. Each addition then raises the count by one. No DOM access is needed for this calculation.',
  ],
  [
    'Apply a permission rule',
    'if id == owner',
    'Only Some(1) passes the ownership guard. A signed-in user can still lack access to a particular book.',
  ],
  [
    'Choose a release gate',
    'filter',
    'The last result exceeds both limits but the predicate considers each request once. One failing request triggers the pause.',
  ],
])
  guidance.push({ title, token, explain })
