import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { LockKeyhole } from 'lucide-react';
import { Button } from '../ui/Button';
import { CONFIG } from '../../lib/config';
import { useStudio } from '../../state/studio';

/**
 * Passcode gate for the faculty pages (brief CONFIG: "demo-grade, not real auth"). The passcode ships in the
 * client bundle, so it keeps students out of the answer key in a classroom demo and nothing more. The page says so.
 */
export function FacultyGate({ title, children }: { title: string; children: ReactNode }) {
  const unlocked = useStudio((s) => s.unlocked);
  const unlock = useStudio((s) => s.unlock);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const inputId = useId();
  const errorId = useId();

  if (unlocked) return <>{children}</>;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (value.trim() === CONFIG.facultyPasscode) {
      setWrong(false);
      unlock();
    } else setWrong(true);
  };

  return (
    <div className="container-content py-16">
      <div className="card mx-auto max-w-md p-6">
        <p className="flex items-center gap-2 text-xs font-semibold text-muted">
          <LockKeyhole aria-hidden="true" className="size-4" /> Faculty only
        </p>
        <h1 className="mt-1 text-2xl">{title}</h1>
        <p className="mt-3 text-sm text-ink-soft">
          This page shows answer keys, so it sits behind the faculty passcode. In this demo build the passcode
          is printed on the <Link to="/judges">judge&apos;s tour</Link>. It is a classroom convenience, not
          security: the code runs in your browser.
        </p>
        <form onSubmit={submit} className="mt-5 space-y-3" noValidate>
          <label htmlFor={inputId} className="block text-sm font-medium">
            Faculty passcode
          </label>
          <input
            id={inputId}
            type="password"
            autoComplete="off"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-invalid={wrong || undefined}
            aria-describedby={wrong ? errorId : undefined}
            className="field w-full"
          />
          {wrong && (
            <p id={errorId} role="alert" className="text-sm text-contradicted">
              That passcode is not right. Check the judge&apos;s tour page for the demo passcode.
            </p>
          )}
          <Button type="submit">Unlock</Button>
        </form>
      </div>
    </div>
  );
}
