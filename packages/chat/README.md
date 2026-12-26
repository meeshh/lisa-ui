# @lisa-ui/chat

The parts of a conversation with an assistant: what was said, what it does, what it asks first, and the field to write in. It sends and stores nothing, and Markdown stays in the app.

```sh
pnpm add @lisa-ui/chat @lisa-ui/react @lisa-ui/theme @base-ui/react lucide-react tailwindcss
```

```css
@import "tailwindcss";
@import "@lisa-ui/theme/theme.css";
@import "@lisa-ui/react/styles.css";
@import "@lisa-ui/chat/styles.css";
```

```tsx
import { ChatComposer } from "@lisa-ui/chat/composer";
import { ChatLog } from "@lisa-ui/chat/log";
import { ChatMessage, ChatText } from "@lisa-ui/chat/message";
import { ChatStep } from "@lisa-ui/chat/step";

<ChatLog>
  <ChatMessage from="me" author="You">
    What is planned for Friday?
  </ChatMessage>
  <ChatStep>Looked in the calendar</ChatStep>
  <ChatMessage from="them" author="Assistant">
    <ChatText>
      <Markdown>{answer}</Markdown>
    </ChatText>
  </ChatMessage>
</ChatLog>
<ChatComposer
  aria-label="Your question"
  value={text}
  onValueChange={setText}
  onSend={send}
  working={working}
  onStop={stop}
/>;
```

| Import                      | For                                                                   |
| --------------------------- | --------------------------------------------------------------------- |
| `@lisa-ui/chat/log`         | What was said, following new text unless somebody scrolled up to read |
| `@lisa-ui/chat/message`     | One message, who is speaking, and the look of Markdown                |
| `@lisa-ui/chat/step`        | What the assistant looked up or is doing                              |
| `@lisa-ui/chat/action`      | A change: what happens, a yes or no first, and what came of it        |
| `@lisa-ui/chat/composer`    | The field to write in, with sending, stopping and more buttons        |
| `@lisa-ui/chat/suggestions` | Before the first question: what to ask                                |

[Everything about lisa-ui](https://github.com/meeshh/lisa-ui)
