import React from 'react'
import { lessons, webModuleIds } from './course'
import { Award, Lock } from 'lucide-react'
export default function Achievements({ s, full = false }) {
  const right = lessons.filter((l) => s.answers[l.id]?.pick === l.right).length
  const xp = s.done.length * 10 + right * 5 + s.drills.length * 5 + s.passed.length * 50
  const webCompleted = s.done.filter((id) => webModuleIds.has(lessons[id]?.group)).length
  const level = Math.floor(xp / 100) + 1
  const goals = [
    ['First steps', s.done.length, 1, 'lesson complete'],
    ['Code reader', right, 10, 'correct quizzes'],
    ['Builder', s.passed.length, 1, 'accepted project'],
    ['Hands on', s.drills.length, 20, 'code drills'],
    ['Borrow checker', s.done.filter((id) => id >= 17 && id <= 22).length, 6, 'ownership lessons'],
    ['System designer', s.done.filter((id) => id >= 64 && id <= 69).length, 6, 'design lessons'],
    ['Web developer', webCompleted, 15, 'web lessons'],
    ['Trail guide', s.passed.length, 10, 'accepted projects'],
  ]
  const next = goals.find(([, a, b]) => a < b)
  return (
    <div className="achieve">
      <div className="between">
        <strong>
          <Award /> Level {level}
        </strong>
        <b>{xp} XP</b>
      </div>
      <progress value={xp % 100} max="100" />
      {full ? (
        <>
          <p>
            Earn 10 XP per completed lesson, 5 per solved drill or correct quiz and 50 per accepted
            project. Each counts once. Every 100 XP adds a level.
          </p>
          <div className="awards">
            {goals.map(([title, a, b, unit]) => (
              <div className={a >= b ? 'earned' : ''} key={title}>
                {a >= b ? <Award /> : <Lock />}
                <div>
                  <b>{title}</b>
                  <br />
                  {Math.min(a, b)}/{b} {unit}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <a href="#progress">
          {next ? 'Next badge · ' + next[0] + ' (' + next[1] + '/' + next[2] + ')' : 'All badges earned'}
        </a>
      )}
    </div>
  )
}
