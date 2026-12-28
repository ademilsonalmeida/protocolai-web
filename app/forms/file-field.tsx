import { Paperclip } from "lucide-react";
import type { ComponentProps } from "react";

import { TextField } from "./fields";

type FileFieldProps = Omit<ComponentProps<typeof TextField>, "type" | "accept" | "missing"> & {
  accept: string;
  missing: string;
};

/** Campo de arquivo. O `accept` só orienta a escolha: quem confere o conteúdo é a API. */
export function FileField(props: FileFieldProps) {
  return <TextField icon={Paperclip} type="file" {...props} />;
}
