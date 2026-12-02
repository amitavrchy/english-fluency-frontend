export function PageHeader({ title, bn, description }: { title: string; bn?: string; description?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-h1">
        {title} {bn ? <span className="text-muted-foreground">· {bn}</span> : null}
      </h1>
      {description ? <p className="mt-1 text-muted-foreground">{description}</p> : null}
    </div>
  );
}
