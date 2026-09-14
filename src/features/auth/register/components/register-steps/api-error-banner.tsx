export default function ApiErrorBanner({ message }: { message: string }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="rounded-md border border-ds-border-danger-faint bg-ds-danger-fade px-3 py-2 text-center text-sm font-medium text-ds-text-danger"
    >
      {message}
    </p>
  );
}