import type { AreaNode } from "../api/types";
import { Field } from "./ui";

/**
 * Árvore de áreas e profissões com seleção múltipla em qualquer nível: a pessoa marca a área inteira (TI) ou só
 * algumas profissões (Desenvolvedor back-end). O valor é a lista de códigos escolhidos.
 */
export function AreaPicker({ label, hint, info, tree, value, onChange }: {
  label: string;
  hint?: string;
  info?: string;
  tree: AreaNode[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const toggle = (code: string) => onChange(value.includes(code) ? value.filter((c) => c !== code) : [...value, code]);
  const render = (nodes: AreaNode[], nested: boolean) => (
    <ul className={nested ? "area-tree area-tree-nested" : "area-tree"} style={nested ? { paddingLeft: "1.2rem", listStyle: "none" } : { listStyle: "none", paddingLeft: 0 }}>
      {nodes.map((node) => (
        <li key={node.code}>
          <label style={{ display: "inline-flex", gap: "0.4rem", alignItems: "center" }}>
            <input type="checkbox" checked={value.includes(node.code)} onChange={() => toggle(node.code)} />
            <span>{node.name}</span>
          </label>
          {node.children.length > 0 && render(node.children, true)}
        </li>
      ))}
    </ul>
  );
  return (
    <Field label={label} hint={hint} info={info} wide>
      <div className="area-picker" style={{ maxHeight: "24rem", overflowY: "auto" }}>{render(tree, false)}</div>
    </Field>
  );
}
