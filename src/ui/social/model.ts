import type { Base } from "../Setup";
export type SocialProps = Base & {
  username?: string;
  slug?: string;
  call: (op: string, body?: object) => Promise<unknown>;
};
