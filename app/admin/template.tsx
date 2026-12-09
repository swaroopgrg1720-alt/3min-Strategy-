/** Re-mounts on every admin navigation, so each page eases in instead of snapping. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="admin-enter">{children}</div>;
}
