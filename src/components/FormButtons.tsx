import { cancelButtonClass, submitButtonClass } from './formStyles';

/** Cancel + submit row shared by all forms. */
export default function FormButtons({ submitLabel, onCancel }: { submitLabel: string; onCancel: () => void }) {
  return (
    <div className="flex justify-end space-x-3">
      <button type="button" onClick={onCancel} className={cancelButtonClass}>Cancel</button>
      <button type="submit" className={submitButtonClass}>{submitLabel}</button>
    </div>
  );
}
