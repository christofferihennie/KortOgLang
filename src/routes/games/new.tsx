import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/games/new")({
  component: newGame,
});

function newGame() {
  return (
    <>
      <h1>Hei!</h1>
    </>
  );
}
