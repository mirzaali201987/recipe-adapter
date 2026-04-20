// source_handbook: week11-hackathon-preparation
export const metadata = {
  title: "Recipe Adapter",
  description: "Adapt any recipe to your dietary constraints, grounded in a substitution database.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          background: "#fafaf7",
          color: "#1a1a1a",
        }}
      >
        {children}
      </body>
    </html>
  );
}
