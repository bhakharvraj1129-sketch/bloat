import { DiaryShell } from "./shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <DiaryShell>{children}</DiaryShell>;
}
