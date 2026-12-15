import { getVisitAtmosphere } from './inaka-easter-egg';

let printedOnce = false;

export function printAsciiArt(color: string = '#e5c158') {
  const visit = getVisitAtmosphere();
  if (!printedOnce) {
    printedOnce = true;
  }
  const art = `
%c
    ██████╗ ██╗██╗██╗███████╗██╗  ██╗██╗██╗██╗
    ██╔══██╗██║██║██║██╔════╝██║  ██║██║██║██║
    ██████╔╝██║██║██║███████╗███████║██║██║██║
    ██╔══██╗██║██║██║╚════██║██╔══██║██║██║██║
    ██║  ██║██║██║██║███████║██║  ██║██║██║██║
    ╚═╝  ╚═╝╚═╝╚═╝╚═╝╚══════╝╚═╝  ╚═╝╚═╝╚═╝╚═╝

    > Portfolio v2.0 | Rishiraj Sajeev
    > [${visit.code}] ${visit.note}
    `;
  const style = `color: ${color}; font-family: monospace; font-weight: 900; line-height: 1.2;`;
  console.log(art, style);
}
