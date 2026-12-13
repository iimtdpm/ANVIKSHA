import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { LockKeyhole } from 'lucide-react';
import { Button } from '../ui/Button';
import { CONFIG } from '../../lib/config';
import { useStudio } from '../../state/studio';

// Public demo gate for pages with answer keys.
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
          <LockKeyhole aria-hidden="true" className="size-4" /> Faculty demo
        </p>
        <h1 className="mt-1 text-2xl">{title}</h1>
        <p className="mt-3 text-sm text-ink-soft">
          This public demo includes the answer keys.
        </p>
        <form onSubmit={submit} className="mt-5 space-y-3" noValidate>
          <label htmlFor={inputId} className="block text-sm font-medium">
            Faculty passcode
          </label>
          <p id={`${inputId}-hint`} className="text-sm">Demo passcode <code className="select-all font-bold">{CONFIG.facultyPasscode}</code></p>
          <input
            id={inputId}
            type="password"
            autoComplete="off"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-invalid={wrong || undefined}
            aria-describedby={`${inputId}-hint${wrong ? ` ${errorId}` : ""}`}
            className="field w-full"
          />
          {wrong && (
            <p id={errorId} role="alert" className="text-sm text-contradicted">
              Please enter the demo passcode shown above.
            </p>
          )}
          <Button type="submit">Unlock</Button>
        </form>
      </div>
    </div>
  );
}
