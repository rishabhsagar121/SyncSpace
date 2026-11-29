import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// A form field with an icon on the left. Password fields get a show / hide button.
const AuthInput = forwardRef(function AuthInput({ icon: Icon, error, type = 'text', className = '', ...props }, ref) {
  const [shown, setShown] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-paper-muted" />
        )}
        <input
          ref={ref}
          type={isPassword && shown ? 'text' : type}
          aria-invalid={!!error}
          className={`h-12 w-full rounded-lg border bg-[#0d0d0d]/80 text-sm text-paper outline-none transition-colors placeholder:text-paper-muted/70 focus:border-ember ${
            Icon ? 'pl-11' : 'pl-4'
          } ${isPassword ? 'pr-11' : 'pr-4'} ${error ? 'border-ember-dim' : 'border-border'} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-paper-muted hover:text-paper"
          >
            {shown ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        )}
      </div>
      {error && <p className="text-xs text-ember-hot">{error}</p>}
    </div>
  );
});

export default AuthInput;