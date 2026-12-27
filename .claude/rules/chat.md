---
paths:
  - "packages/chat/**"
---

# Chat

The parts of a conversation with an assistant. The app has the conversation, sends, stops and stores; here is only how it looks, reads and is used with the keyboard.

- **`ChatLog`** is a `log`, so what is added is read out. It follows new text unless somebody scrolled up, and then has a button back down. Never scroll it from the app.
- **`ChatMessage`** says who wrote it (`author`), as the side it stands on can only be seen. `writing` makes a screen reader wait for the end. `avatar` and `time` are the app's, and so is a colour for each speaker, by `className`.
- **Markdown stays in the app**, with its parser: `ChatText` only gives the elements their look. Which links and pictures an answer may have is the app's to decide, as text of a model isn't to be trusted.
- **`ChatStep`** is what it does on the way and changes nothing. What changes something is a **`ChatAction`**: it says exactly what happens, and with `waiting` nothing happens before a press. It never gets the focus by itself, so that nobody says yes by accident.
- **`ChatComposer`**: Enter sends and Shift Enter starts a line, but not while a word is being put together. Typing ahead always works. Without text it only sends with `sendable`, for what goes along. The app empties the field, so that nothing is lost when sending fails.
