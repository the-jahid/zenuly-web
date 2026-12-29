import { Shell } from "../site";
import "./tools.css";

export default function ToolsLayout({ children }: LayoutProps<"/tools">) {
  return <Shell>{children}</Shell>;
}
