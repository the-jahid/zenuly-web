import "./tools.css";
import Link from "next/link";
import { toolHref, toolPages, type ToolPageInfo } from "./catalog";

export function ToolLinks({ tools = toolPages }: { tools?: readonly ToolPageInfo[] }) {
  return (
    <ul className="tool-links">
      {tools.map((tool) => {
        const Icon = tool.icon;
        return (
          <li key={tool.id}>
            <Link href={toolHref(tool.id)}>
              <span className={`badge ${tool.group}`}>
                <Icon aria-hidden="true" />
              </span>
              <span>
                <b>{tool.name}</b>
                {tool.summary}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
