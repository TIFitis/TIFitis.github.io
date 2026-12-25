% Akash Banerjee's CV. XeLaTeX uses only the fonts bundled in fonts/.
\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{cv-style}[2026/12/25 Two-page curriculum vitae]
\newif\ifcvprint
\DeclareOption{print}{\cvprinttrue}
\DeclareOption*{\PassOptionsToClass{\CurrentOption}{article}}
\ProcessOptions\relax
\LoadClass{article}

\RequirePackage[left=10mm,right=12mm,top=24mm,bottom=15mm,footskip=8mm,nohead]{geometry}
\RequirePackage{fontspec}
\RequirePackage{xcolor}
\RequirePackage{eso-pic}
\RequirePackage{hyperref}
\setmainfont{Roboto-Regular}[
  Path=fonts/, Extension=.ttf, Ligatures=TeX,
  BoldFont=RobotoCondensed-Bold, ItalicFont=Roboto-LightItalic]
\newfontfamily\thinfont{Roboto-Thin}[Path=fonts/,Extension=.ttf]

\definecolor{banner}{HTML}{303944}
\definecolor{ink}{HTML}{202C3B}
\definecolor{body}{HTML}{242F3B}
\definecolor{meta}{HTML}{203246}
\definecolor{link}{HTML}{063E73}
\definecolor{line}{HTML}{CBD6DD}
\definecolor{blue}{HTML}{005468}
\definecolor{rose}{HTML}{B1295A}
\definecolor{orange}{HTML}{A94F0B}
\definecolor{green}{HTML}{207254}
\ifcvprint
  \colorlet{banner}{white}
  \colorlet{ink}{black}
  \colorlet{body}{black}
  \colorlet{link}{black}
  \colorlet{meta}{black!80}
  \colorlet{blue}{black}
  \colorlet{rose}{black}
  \colorlet{orange}{black}
  \colorlet{green}{black}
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
\setlength{\railwidth}{40mm}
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
      \ifcvprint\color{ink}\else\color{white}\fi
      \fontsize{34pt}{40pt}\selectfont{\thinfont #1}#2}}%
  }}%
}
\newcommand{\divider}[2]{%
  \AddToShipoutPictureBG*{\AtPageUpperLeft{%
    \put(\LenToUnit{53mm},-\LenToUnit{#2}){\color{line}\rule{.55pt}{\dimexpr#2-#1\relax}}%
  }}%
}
\newenvironment{aside}{%
  \begin{minipage}[t]{\railwidth}\vspace{0pt}\raggedleft
  \fontsize{10.3pt}{13.9pt}\selectfont\color{body}%
}{\par\end{minipage}\hspace{\railgap}\ignorespaces}
\newenvironment{maincolumn}{%
  \begin{minipage}[t]{\dimexpr\linewidth-\railwidth-\railgap\relax}%
  \vspace{0pt}\raggedright\cvbody
}{\par\end{minipage}\par}
\newcommand{\sideheading}[1]{%
  \par\pdfbookmark[1]{#1}{side.\thesection}\stepcounter{section}%
  {\fontsize{15pt}{17pt}\selectfont\bfseries\color{ink}#1\par}\vspace{4pt}}
\newcommand{\skill}[2]{\par\textbf{\color{blue}#1}\par #2\par}

% Keep the original three-letter accent in each heading.
\newcommand{\cvsection}[3]{%
  \par\stepcounter{section}\pdfbookmark[1]{#2#3}{sec.\thesection}%
  {\fontsize{17.6pt}{20pt}\selectfont\bfseries\color{ink}{\color{#1}#2}#3\par}%
  \nobreak\vspace{5pt}}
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
\setlength{\projectgap}{9.6pt}
\newcommand{\project}[4]{%
  \cvrow{#1}{\cvtitle{#2}\meta{#3}\par #4}\vspace{\projectgap}}
\newcommand{\continuation}{%
  \newgeometry{left=10mm,right=12mm,top=12mm,bottom=15mm,footskip=8mm,nohead}%
  \setlength{\datewidth}{\dimexpr\railwidth+\railgap\relax}%
  \setlength{\dategap}{\railgap}%
  \setlength{\projectgap}{6.25pt}%
  \divider{12mm}{280mm}%
  \noindent\hspace*{\datewidth}\begin{minipage}[t]{\dimexpr\linewidth-\datewidth\relax}
    \cvsection{green}{Sel}{ected Technical Work (continued)}%
  \end{minipage}\par}
\def\@oddfoot{\cvmeta Akash Banerjee\hfil\thepage\enspace/\enspace\pageref*{cv-end}}
\let\@evenfoot\@oddfoot
