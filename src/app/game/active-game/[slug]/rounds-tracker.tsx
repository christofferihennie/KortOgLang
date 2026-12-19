"use client";

import { type Preloaded, useMutation, usePreloadedQuery, useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { api } from "#/_generated/api";
import type { Id } from "#/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { userColors } from "%/constants/colors";

export default function RoundTracker(props: {
    preloadedRounds: Preloaded<typeof api.rounds.getRounds>;
}) {
    const [round, setRound] = useState<string>("1");
    const rounds = usePreloadedQuery(props.preloadedRounds);
    const game = useQuery(api.games.getGameInfo, { gameId: rounds[0].gameId });
    const roundScores = useQuery(api.rounds.getParticipantsForRounds, {
        gameId: rounds[0].gameId,
    });
    const updateUserScore = useMutation(api.rounds.updateScore);
    const user = useQuery(api.users.getUser);

    // Local state to manage input values
    const [inputValues, setInputValues] = useState<Record<string, string>>({});
    const focusedIdRef = useRef<string | null>(null);
    const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

    // Sync server data to local state when it changes, without clobbering the actively focused input
    useEffect(() => {
        if (roundScores) {
            setInputValues((prev) => {
                const newInputValues: Record<string, string> = {};
                for (const round of roundScores) {
                    for (const participant of round.scores) {
                        if (
                            focusedIdRef.current === participant._id &&
                            prev[participant._id] !== undefined
                        ) {
                            newInputValues[participant._id] = prev[participant._id];
                        } else {
                            newInputValues[participant._id] = participant.score.toString();
                        }
                    }
                }
                return newInputValues;
            });
        }
    }, [roundScores]);

    const handleToggleSign = (participantId: Id<"roundScores">) => {
        const current = inputValues[participantId] ?? "";
        let nextValue: string;

        if (current === "" || current === "0") {
            nextValue = "-";
        } else if (current === "-") {
            nextValue = "";
        } else if (current.startsWith("-")) {
            nextValue = current.slice(1);
        } else {
            nextValue = `-${current}`;
        }

        setInputValues((prev) => ({
            ...prev,
            [participantId]: nextValue,
        }));

        if (nextValue === "-") {
            inputRefs.current[participantId]?.focus();
            return;
        }

        if (nextValue === "") {
            return;
        }

        const numericValue = Number.parseInt(nextValue, 10);
        if (!Number.isNaN(numericValue)) {
            updateUserScore({
                roundScoreId: participantId,
                score: numericValue === 0 ? 0 : numericValue,
            });
        }
    };

    if (!rounds || rounds.length === 0) {
        return <div>No rounds available</div>;
    }

    return (
        <Tabs value={round}>
            <div className='flex justify-between'>
                <TabsList className='overflow-x-scroll'>
                    {rounds.map((round) => (
                        <TabsTrigger
                            key={round.roundNumber}
                            value={round.roundNumber.toString()}
                            onClick={() => setRound(round.roundNumber.toString())}
                        >
                            {round.roundNumber}
                        </TabsTrigger>
                    ))}
                </TabsList>
                <Button
                    type='button'
                    onClick={() => {
                        const nextRound = (Number.parseInt(round, 10) + 1) % (rounds.length + 1);
                        setRound(nextRound === 0 ? "1" : nextRound.toString());
                    }}
                >
                    Neste runde
                </Button>
            </div>
            {roundScores?.map((round) => (
                <TabsContent key={round.roundId} value={round.roundNumber.toString()}>
                    <h4 className='scroll-m-20 leading-7 font-semibold tracking-tight'>
                        {round.roundName}{" "}
                        {game?.type === "9 runder" && `(${round.roundNumber + 6})`}:
                    </h4>
                    <Table key={round.roundId}>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Spiller</TableHead>
                                <TableHead>Poeng</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {round.scores.map((participant) => {
                                const isDisabled = !game?.gameMaster
                                    ? participant.userId !== user?._id
                                    : participant.gameMaster;

                                return (
                                    <TableRow key={participant._id}>
                                        <TableCell>
                                            <div
                                                className={`${
                                                    userColors[
                                                        (
                                                            participant.userInfo
                                                                ?.gameColor as keyof typeof userColors
                                                        ) || "slate"
                                                    ]
                                                } rounded-md py-4 px-2 w-full`}
                                            >
                                                {participant.userInfo?.name || "Ukjent"}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className='flex items-center gap-1.5'>
                                                <Button
                                                    type='button'
                                                    variant='outline'
                                                    size='icon'
                                                    disabled={isDisabled}
                                                    aria-label='Bytt fortegn'
                                                    onMouseDown={(e) => e.preventDefault()}
                                                    onClick={() =>
                                                        handleToggleSign(participant._id)
                                                    }
                                                >
                                                    <span className='text-base leading-none'>
                                                        ±
                                                    </span>
                                                </Button>
                                                <Input
                                                    ref={(el) => {
                                                        inputRefs.current[participant._id] = el;
                                                    }}
                                                    className='min-w-16'
                                                    inputMode='numeric'
                                                    type='text'
                                                    value={inputValues[participant._id] ?? ""}
                                                    disabled={isDisabled}
                                                    onFocus={() => {
                                                        focusedIdRef.current = participant._id;
                                                    }}
                                                    onBlur={() => {
                                                        if (
                                                            focusedIdRef.current === participant._id
                                                        ) {
                                                            focusedIdRef.current = null;
                                                        }
                                                        setInputValues((prev) => {
                                                            const current =
                                                                prev[participant._id] ?? "";
                                                            if (current === "" || current === "-") {
                                                                return {
                                                                    ...prev,
                                                                    [participant._id]:
                                                                        participant.score.toString(),
                                                                };
                                                            }
                                                            const parsed = Number.parseInt(
                                                                current,
                                                                10,
                                                            );
                                                            if (!Number.isNaN(parsed)) {
                                                                return {
                                                                    ...prev,
                                                                    [participant._id]: (parsed === 0
                                                                        ? 0
                                                                        : parsed
                                                                    ).toString(),
                                                                };
                                                            }
                                                            return prev;
                                                        });
                                                    }}
                                                    onChange={(e) => {
                                                        const value = e.target.value;

                                                        if (!/^-?\d*$/.test(value)) {
                                                            return;
                                                        }

                                                        // Update local state immediately
                                                        setInputValues((prev) => ({
                                                            ...prev,
                                                            [participant._id]: value,
                                                        }));

                                                        // Allow empty or lone minus while typing
                                                        if (value === "" || value === "-") {
                                                            return;
                                                        }

                                                        const numericValue = Number.parseInt(
                                                            value,
                                                            10,
                                                        );

                                                        // Only update server if it's a valid number
                                                        if (!Number.isNaN(numericValue)) {
                                                            updateUserScore({
                                                                roundScoreId: participant._id,
                                                                score:
                                                                    numericValue === 0
                                                                        ? 0
                                                                        : numericValue,
                                                            });
                                                        }
                                                    }}
                                                />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TabsContent>
            ))}
        </Tabs>
    );
}
