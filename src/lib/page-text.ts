/* Pages are written in the dashboard as plain text: "## Heading", paragraphs, "- " bullets and "Q:" / "A:" lines. */
export function sectionsOf(content: string) {
  const [intro = "", ...parts] = content.split(/^## +/m);
  return {
    intro: intro.trim(),
    sections: parts.map((part) => {
      const [title = "", ...body] = part.split("\n");
      return { title: title.trim(), body: body.join("\n").trim() };
    }),
  };
}
export function questionsOf(content: string) {
  return content
    .split(/^Q: */m)
    .slice(1)
    .map((part) => {
      const [question = "", answer = ""] = part.split(/^A: */m);
      return { question: question.trim(), answer: answer.replace(/^## .*$/gm, "").trim() };
    });
}
