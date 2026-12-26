# @lisa-ui/utils

Small pure functions, without any dependency.

```sh
pnpm add @lisa-ui/utils
```

```ts
import { chordsOf, matches } from "@lisa-ui/utils/keys";
import { readNumber, readSum } from "@lisa-ui/utils/numbers";
import { matching } from "@lisa-ui/utils/search";

readNumber("1.200,50 €"); // 1200.5
readSum("=3*12+4"); // 40
matching("tap", [{ name: "Mixer tap" }, { name: "Sink" }]); // the best ones first
```

| Import      | What is in it                                                    |
| ----------- | ---------------------------------------------------------------- |
| `clipboard` | Copying a text, also one that is still made                      |
| `errors`    | What to pass on about an error, and code that couldn't be loaded |
| `dates`     | `2026-12-31` to a `Date`, and back                               |
| `keys`      | Reading and naming keyboard shortcuts                            |
| `numbers`   | Numbers and sums that people typed                               |
| `search`    | Finding by name, the closest first                               |

[Everything about lisa-ui](https://github.com/meeshh/lisa-ui)
