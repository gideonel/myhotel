"use client";

import Button from "@/components/ui/Button";

interface Props {
  roomId: string;
  roomType: string;
  price: number;
}

export default function MakeReservationButton({ roomId, roomType, price }: Props) {
  const handleClick = () => {
    const query = new URLSearchParams({
      roomId,
      roomType,
      price: price.toString(),
    }).toString();
    window.location.href = `/booking?${query}`;
  };

  return <Button onClick={handleClick}>Make Reservation</Button>;
}
