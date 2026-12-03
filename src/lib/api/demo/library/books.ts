import type { Book } from "./build";
import { office } from "./office";
import { money } from "./money";
import { health } from "./health";
import { city } from "./city";
import { campus } from "./campus";
import { abroad } from "./abroad";
import { startup } from "./startup";
import { newsroom } from "./newsroom";
import { climate } from "./climate";
import { family } from "./family";
import { courtroom } from "./courtroom";
import { ideas } from "./ideas";
import { writer } from "./writer";
import { phrasal } from "./phrasal";
import { tech } from "./tech";
import { power } from "./power";
import { travel } from "./travel";
import { detective } from "./detective";

/** Series in reading order: upper-intermediate (B2) first, then advanced (C1, C2). */
export const books: Book[] = [office, money, health, city, campus, abroad, startup, newsroom, climate, family, courtroom, ideas, writer, phrasal, tech, power, travel, detective];
