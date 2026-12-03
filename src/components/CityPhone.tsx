"use client";

import { useState } from "react";

const EXAMPLE: Record<string, string> = { Montreal: "+1 514 000 0000", "Bogotá": "+57 300 000 0000", Miami: "+1 305 000 0000" };

/** I5: the WhatsApp example follows the city you pick. */
export function CityPhone({ l }: { l: { phone: string; phoneHint: string; city: string } }) {
  const [city, setCity] = useState("Montreal");
  return (
    <div className="grid-2">
      <label className="field" htmlFor="city">{l.city}
        <select id="city" name="city" value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="Montreal">Montreal</option>
          <option value="Bogotá">Bogotá</option>
          <option value="Miami">Miami</option>
        </select>
      </label>
      <label className="field" htmlFor="phone">{l.phone}
        <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder={EXAMPLE[city]} required />
        <small>{l.phoneHint}</small>
      </label>
    </div>
  );
}
