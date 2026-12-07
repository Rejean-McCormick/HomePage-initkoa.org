// components\PageSection.js
// components/PageSection.js
export default function PageSection({ children, className = '' }) {
  return (
    <section
      className={`max-w-4xl mx-auto my-12 px-4 py-10 koa-mineral koa-signature prose prose-slate ${className}`}
    >
      {children}
    </section>
  );
}
