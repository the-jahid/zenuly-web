import { Shell } from "../site";
import "../tools/tools.css";

export default function BlogLayout({ children }: LayoutProps<"/blog">) {
  return <Shell>{children}</Shell>;
}
