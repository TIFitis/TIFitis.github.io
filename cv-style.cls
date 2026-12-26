% Akash Banerjee's CV. XeLaTeX uses only the fonts bundled in fonts/.
\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{cv-style}[2026/12/25 Two-page curriculum vitae]
\newif\ifcvprint
\DeclareOption{print}{\cvprinttrue}
\DeclareOption*{\PassOptionsToClass{\CurrentOption}{article}}
\ProcessOptions\relax
\LoadClass{article}

\RequirePackage[left=8mm,right=12mm,top=24mm,bottom=15mm,footskip=8mm,nohead]{geometry}
\RequirePackage{fontspec}
\RequirePackage{xcolor}
\RequirePackage{eso-pic}
\RequirePackage{tikz}
\usetikzlibrary{svg.path}
\RequirePackage{hyperref}
\setmainfont{Roboto-Regular}[
  Path=fonts/, Extension=.ttf, Ligatures=TeX,
  BoldFont=RobotoCondensed-Bold, ItalicFont=Roboto-LightItalic]
\newfontfamily\namefont{Roboto-Light}[Path=fonts/,Extension=.ttf]

% White paper and charcoal banner from the original CV (76771e1, 52c958d).
\definecolor{banner}{HTML}{4D4D4D}
\definecolor{ink}{HTML}{1F1F1F}
\definecolor{body}{HTML}{262626}
\definecolor{meta}{HTML}{333333}
\colorlet{nameink}{white}
\colorlet{line}{black!20}
\definecolor{blue}{HTML}{66D9EE}
\definecolor{rose}{HTML}{FA2772}
\definecolor{orange}{HTML}{FE9720}
\definecolor{green}{HTML}{A7E22E}
\definecolor{purple}{HTML}{9358FE}
\definecolor{link}{HTML}{003F5A}
\ifcvprint
  \colorlet{banner}{white}
  \colorlet{nameink}{black}
  \colorlet{line}{black!15}
  \colorlet{ink}{black}
  \colorlet{body}{black}
  \colorlet{link}{black}
  \colorlet{meta}{black!80}
  \colorlet{blue}{black}
  \colorlet{rose}{black}
  \colorlet{orange}{black}
  \colorlet{green}{black}
  \colorlet{purple}{black}
\else
  % Keep the original hues, darkening the lightest initials for white paper.
  \colorlet{blueAccent}{blue!68!black}
  \colorlet{roseAccent}{rose}
  \colorlet{orangeAccent}{orange!78!black}
  \colorlet{greenAccent}{green!67!black}
  \colorlet{purpleAccent}{purple}
\fi
\hypersetup{
  pdftitle={CV | Akash Banerjee},pdfauthor={Akash Banerjee},
  pdfsubject={Compiler engineering, LLVM, MLIR and OpenMP GPU offload},
  pdflang={en-GB}, unicode=true, bookmarksopen=true,
  colorlinks=true,urlcolor=link,linkcolor=link,breaklinks=true
}
\urlstyle{same}
\setlength{\parindent}{0pt}
\setlength{\parskip}{0pt}
\setlength{\emergencystretch}{1em}
\newlength{\railwidth}
\setlength{\railwidth}{42mm}
\newlength{\railgap}
\setlength{\railgap}{6mm}
\newlength{\dategap}
\setlength{\dategap}{2mm}
\newlength{\datewidth}
\setlength{\datewidth}{27.8mm}
\newcommand{\cvbody}{\fontsize{10.6pt}{14.5pt}\selectfont\color{body}}
\newcommand{\cvmeta}{\fontsize{10.4pt}{13.9pt}\selectfont\color{meta}}
\AtBeginDocument{\cvbody\raggedright}
\raggedbottom

% Original split-weight name banner. The optional print style saves ink.
\newcommand{\header}[2]{%
  \AddToShipoutPictureBG*{\AtPageUpperLeft{%
    \put(0,-\LenToUnit{19mm}){\color{banner}\rule{\paperwidth}{19mm}}%
    \put(0,-\LenToUnit{13.2mm}){\makebox[\paperwidth][c]{%
      \color{nameink}\fontsize{34pt}{40pt}\selectfont{\namefont #1}#2}}%
  }}%
}
\newcommand{\divider}[2]{%
  \AddToShipoutPictureBG*{\AtPageUpperLeft{%
    \put(\LenToUnit{53mm},-\LenToUnit{#2}){\color{line}\rule{.55pt}{\dimexpr#2-#1\relax}}%
  }}%
}
\newenvironment{aside}{%
  \begin{minipage}[t]{\railwidth}\vspace{0pt}\raggedleft
  \fontsize{10.3pt}{14.9pt}\selectfont\color{body}%
}{\par\end{minipage}\hspace{\railgap}\ignorespaces}
\newenvironment{maincolumn}{%
  \begin{minipage}[t]{\dimexpr\linewidth-\railwidth-\railgap\relax}%
  \vspace{0pt}\raggedright\cvbody
}{\par\end{minipage}\par}
\newcommand{\sideheading}[1]{%
  \par\pdfbookmark[1]{#1}{side.\thesection}\stepcounter{section}%
  {\fontsize{15pt}{17pt}\selectfont\bfseries\color{ink}#1\par}\vspace{4pt}}
\newcommand{\skill}[2]{\par\cvtitle{#1}\par\vspace{2pt}#2\par}
\newcommand{\degree}[5]{%
  \par{\fontsize{10.6pt}{15.5pt}\selectfont
    \cvtitle{#1}\enspace{\cvmeta #2}\par
    \vspace{3pt}#3\par #4\par #5\par}}

% Keep the original three-letter accent in each heading.
\newcommand{\cvsection}[3]{%
  \par\stepcounter{section}\pdfbookmark[1]{#2#3}{sec.\thesection}%
  {\fontsize{17.6pt}{20pt}\selectfont\bfseries\color{ink}{\ifcvprint\else\color{#1Accent}\fi#2}#3%
    \enspace{\color{#1!25}\leaders\hrule height 5.8pt depth -4.3pt\hfill}\par}%
  \nobreak\vspace{8.5pt}\nointerlineskip}
\newcommand{\cvtitle}[1]{{\fontsize{11.8pt}{14pt}\selectfont\bfseries\color{ink}#1}}
\newcommand{\meta}[1]{\hfill{\cvmeta #1}}
\newcommand{\cvrow}[2]{%
  \par\noindent
  \begin{minipage}[t]{\dimexpr\datewidth-\dategap\relax}%
    \ifnum\value{page}=1\raggedright\else\raggedleft\fi\cvmeta\rule{0pt}{9.4pt}#1%
  \end{minipage}\hspace{\dategap}%
  \begin{minipage}[t]{\dimexpr\linewidth-\datewidth\relax}%
    \raggedright\cvbody\rule{0pt}{9.4pt}#2%
  \end{minipage}\par}
\newlength{\projectgap}
\setlength{\projectgap}{7.5pt}
\newcommand{\project}[4]{%
  \cvrow{#1}{\cvtitle{#2}\meta{#3}\par #4}\vspace{\projectgap}}
\newcommand{\workheading}[3]{%
  \noindent\hspace*{\datewidth}\begin{minipage}[t]{\dimexpr\linewidth-\datewidth\relax}
    \cvsection{#1}{#2}{#3}%
  \end{minipage}\par}
\newcommand{\groupdate}[2]{\cvtitle{#1}\par #2}
\newcommand{\continuation}{%
  \newgeometry{left=8mm,right=12mm,top=12mm,bottom=15mm,footskip=8mm,nohead}%
  \setlength{\datewidth}{\dimexpr\railwidth+\railgap\relax}%
  \setlength{\dategap}{\railgap}%
  \setlength{\projectgap}{6.25pt}%
  \divider{0mm}{280mm}%
  \workheading{green}{Sel}{ected Technical Work (continued)}}
\newcommand{\earlierprojects}{%
  \workheading{purple}{Ear}{lier Projects}%
  \setlength{\projectgap}{4pt}}
\def\@oddfoot{\cvmeta Akash Banerjee\hfil\thepage\enspace/\enspace\pageref*{cv-end}}
\let\@evenfoot\@oddfoot

% Reuse the site's Font Awesome brand paths (Fonticons, Inc., CC BY 4.0).
% https://fontawesome.com/license/free | https://creativecommons.org/licenses/by/4.0/
% XeTeX uses glyph positions for links. Anchor the vector's left edge with
% a nonbreaking space in the label's font so the whole icon is clickable.
\newcommand{\contacticon}[2]{%
  \rlap{\char"00A0}%
  \raisebox{-1.65pt}{\tikz[xscale=#1,yscale=-#1]{\fill[link] svg {#2};}}%
  \kern.30em}
\newcommand{\githubicon}{\contacticon{.022}{%
  M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8z}}
\newcommand{\linkedinicon}{\contacticon{.024}{%
  M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z}}
