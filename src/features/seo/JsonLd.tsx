export function JsonLd({ data }: { data: object }) {
  // Escaping "<" stops CMS text from closing the script element.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
