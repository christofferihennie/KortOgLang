import { Header } from "@/components/header";
import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/games/new")({
  staticData: {
    title: "Nytt Spill",
  },
  beforeLoad: ({ context }) => {
    if (!context.userId) {
      throw redirect({ to: "/" });
    }
  },
  component: newGame,
})

function newGame() {
  return (
    <>
      <Header title="Nytt splitt!" />
      <h1>Hei!</h1>
    </>
  )
}
