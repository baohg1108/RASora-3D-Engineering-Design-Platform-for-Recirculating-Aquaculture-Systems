% ============================================================
% rasora.cls - Lớp tài liệu dùng chung của dự án Rasora
%
% CÁCH DÙNG (đầu mỗi main.tex):
%     \newcommand{\sharedpath}{../../_shared}   % đổi nếu thư mục sâu hơn
%     \documentclass{\sharedpath/rasora}
%
% CHUẨN TRÌNH BÀY (văn bản học thuật/kỹ thuật tiếng Việt)
%   Khổ giấy ........ A4
%   Lề .............. trái 3 cm (đóng gáy), phải 2 cm, trên 2,5 cm, dưới 2,5 cm
%   Font ............ Times New Roman 13 pt (tự dùng TeX Gyre Termes nếu máy
%                     không có); bảng và chú thích 11,5 pt
%   Giãn dòng ....... 1,25 (tương đương 1,3 lines của Word)
%   Đoạn văn ........ không thụt đầu dòng, cách đoạn 6 pt, căn đều hai bên
%   Tiêu đề ......... mục 15 pt, mục con 14 pt, mục cấp 3 13 pt, in đậm
%   Đánh số trang ... phần đầu (kiểm soát tài liệu, mục lục): i, ii, ...
%                     nội dung chính: 1, 2, ...
%
% BỐ CỤC FILE NÀY
%   1. Nạp lớp nền và gói            5. Tiêu đề, danh sách, caption
%   2. Font và cỡ chữ                6. Bảng, khối yêu cầu, code
%   3. Trang giấy và header/footer   7. Tiện ích (TODO)
%   4. Thông tin tài liệu (meta)     8. Trang bìa, kiểm soát tài liệu, mục lục
% ============================================================
\NeedsTeXFormat{LaTeX2e}
\ProvidesFile{rasora.cls}[2026/12/19 v1.1.0 Rasora documentation class]

% 1. LAYOUT AND PACKAGES
\LoadClass[12pt,a4paper]{article}
\providecommand{\sharedpath}{../../_shared}

\RequirePackage{fix-cm}
\RequirePackage{etoolbox}
\RequirePackage{fontspec}
\RequirePackage[a4paper,left=3cm,right=2cm,top=2.5cm,bottom=2.5cm,
                headheight=16pt,headsep=0.8cm,footskip=1.1cm]{geometry}
\RequirePackage{setspace}
\RequirePackage[table]{xcolor} 
\RequirePackage{array}
\RequirePackage{longtable}
\RequirePackage{tabularx}
\RequirePackage{graphicx}
\RequirePackage{float}
\RequirePackage{enumitem}
\RequirePackage{titlesec}
\RequirePackage{fancyhdr}
\RequirePackage{needspace}
\RequirePackage{caption}
\RequirePackage{listings}
\RequirePackage[hidelinks]{hyperref}

\graphicspath{{figures/}}
\appto\UrlBreaks{\do\-}
\def\UrlFont{\ttfamily\small}

% 2. FONT VÀ SIZE 
\IfFontExistsTF{Times New Roman}
  {\setmainfont{Times New Roman}}
  {\setmainfont{texgyretermes}[Extension=.otf,UprightFont=*-regular,
     BoldFont=*-bold,ItalicFont=*-italic,BoldItalicFont=*-bolditalic]}
\IfFontExistsTF{Arial}
  {\setsansfont{Arial}}
  {\setsansfont{texgyreheros}[Extension=.otf,UprightFont=*-regular,
     BoldFont=*-bold,ItalicFont=*-italic,BoldItalicFont=*-bolditalic]}
\IfFontExistsTF{Consolas}
  {\setmonofont{Consolas}[Scale=MatchLowercase]}
  {\setmonofont{texgyrecursor}[Extension=.otf,Scale=MatchLowercase,
     UprightFont=*-regular,BoldFont=*-bold,ItalicFont=*-italic,
     BoldItalicFont=*-bolditalic]}

\renewcommand\normalsize{%
  \@setfontsize\normalsize{13}{15.6}%
  \abovedisplayskip 12\p@ \@plus3\p@ \@minus7\p@
  \abovedisplayshortskip \z@ \@plus3\p@
  \belowdisplayshortskip 6.5\p@ \@plus3.5\p@ \@minus3\p@
  \belowdisplayskip \abovedisplayskip
  \let\@listi\@listI}
\renewcommand\small{\@setfontsize\small{11.5}{13.8}}
\renewcommand\footnotesize{\@setfontsize\footnotesize{10.5}{12.6}}
\renewcommand\scriptsize{\@setfontsize\scriptsize{9}{11}}
\renewcommand\tiny{\@setfontsize\tiny{8}{9.6}}
\renewcommand\large{\@setfontsize\large{14.5}{17.4}}
\renewcommand\Large{\@setfontsize\Large{16}{19.2}}
\renewcommand\LARGE{\@setfontsize\LARGE{20}{24}}
\renewcommand\huge{\@setfontsize\huge{24}{28.8}}
\renewcommand\Huge{\@setfontsize\Huge{28}{33.6}}

\setstretch{1.25}
\setlength{\parindent}{0pt}
\setlength{\parskip}{6pt plus 1pt}
\frenchspacing
\hyphenpenalty=10000 \exhyphenpenalty=10000
\tolerance=1500
\emergencystretch=3em
\clubpenalty=5000 \widowpenalty=5000

\setlist{itemsep=2pt,topsep=4pt,parsep=0pt}

\renewcommand{\contentsname}{Mục lục}
\renewcommand{\listfigurename}{Danh mục hình}
\renewcommand{\listtablename}{Danh mục bảng}
\renewcommand{\figurename}{Hình}
\renewcommand{\tablename}{Bảng}
\renewcommand{\appendixname}{Phụ lục}
\renewcommand{\lstlistingname}{Mã nguồn}

% 3. PAGE, HEADER / FOOTER
\definecolor{rsaccent}{HTML}{1F3864}
\definecolor{rstablehead}{HTML}{DCE6F1}
\definecolor{rscodebg}{HTML}{F5F5F5}

\pagestyle{fancy}
\fancyhf{}
\fancyhead[L]{\small \ProjectName{} -- \rs@doctitle}
\fancyhead[R]{\small \rs@docid}
\fancyfoot[L]{\small Phiên bản \rs@docversion{} (\rs@docstatus)}
\fancyfoot[R]{\small Trang \thepage}
\renewcommand{\headrulewidth}{0.4pt}
\renewcommand{\footrulewidth}{0.4pt}

% 4. DOCUMENT INFORMATION
\def\ProjectName{Rasora}
\def\ProjectOrg{[Tên trường]}
\def\ProjectFaculty{[Tên khoa]}
\def\ProjectSupervisor{[Giảng viên hướng dẫn]}
\def\ProjectTeam{[Nhóm thực hiện]}
\InputIfFileExists{\sharedpath/project.tex}{}
  {\ClassWarningNoLine{rasora}{Không tìm thấy \sharedpath/project.tex, dùng giá trị mặc định}}

\newcommand\rs@unset[1]{\textcolor{red}{\textbf{[chưa khai báo: #1]}}}
\newcommand\rs@declare[2]{%
  \expandafter\newcommand\csname #1\endcsname[1]{\csgdef{rs@#2}{##1}}%
  \csgdef{rs@#2}{\rs@unset{#1}}}
\rs@declare{DocID}{docid}
\rs@declare{DocTitle}{doctitle}
\rs@declare{DocVersion}{docversion}
\rs@declare{DocStatus}{docstatus}
\rs@declare{DocOwner}{docowner}
\rs@declare{DocAuthors}{docauthors}
\rs@declare{DocReviewer}{docreviewer}
\rs@declare{DocApprover}{docapprover}
\rs@declare{DocSubtitle}{docsubtitle}
\gdef\rs@docsubtitle{}  

% History: each column \AddRevision{ver}{date}{actor}{content}{Jira Ticket}
\gdef\rs@revrows{}
\gdef\rs@lastver{}
\gdef\rs@lastdate{}
\newcommand\AddRevision[5]{%
  \gappto\rs@revrows{#1 & #2 & #3 & #4 & #5 \\ \hline}%
  \gdef\rs@lastver{#1}\gdef\rs@lastdate{#2}}

\ExplSyntaxOn
\newcommand\rs@checkversion[1]{%
  \regex_match:nVF { \A\d+\.\d+\.\d+\Z } #1
    { \ClassError{rasora}
        {Version~của~tài~liệu~phải~có~dạng~MAJOR.MINOR.PATCH~(ví~dụ~0.1.0)}
        {Sửa~\string\DocVersion~trong~meta.tex.} }}
\ExplSyntaxOff
\newcommand\rs@checkmeta{%
  \rs@checkversion\rs@docversion
  \ifboolexpr{test{\ifdefstring{\rs@docstatus}{Draft}}
           or test{\ifdefstring{\rs@docstatus}{Review}}
           or test{\ifdefstring{\rs@docstatus}{Approved}}}
    {}
    {\ClassError{rasora}{DocStatus phải là Draft, Review hoặc Approved}
       {Sửa \string\DocStatus\space trong meta.tex.}}%
  \ifdefempty{\rs@lastver}
    {\ClassError{rasora}{Chưa có dòng \string\AddRevision\space nào trong meta.tex}
       {Mỗi tài liệu phải có ít nhất dòng Revision History khởi tạo.}}
    {\ifdefequal{\rs@lastver}{\rs@docversion}{}
       {\ClassError{rasora}
          {\string\DocVersion\space (\rs@docversion) khác version của dòng \string\AddRevision\space cuối (\rs@lastver)}
          {Sửa nội dung tài liệu thì phải tăng \string\DocVersion\space VÀ thêm một dòng \string\AddRevision\space mới trong meta.tex.}}}}
\AtBeginDocument{%
  \rs@checkmeta
  \hypersetup{pdftitle={\rs@doctitle},pdfauthor={\rs@docauthors},
              pdfsubject={\rs@docid\space v\rs@docversion}}%
  \def\sectionautorefname{Mục}\def\subsectionautorefname{Mục}
  \def\subsubsectionautorefname{Mục}\def\figureautorefname{Hình}
  \def\tableautorefname{Bảng}\def\appendixautorefname{Phụ lục}}

% 5. TIÊU ĐỀ, DANH SÁCH, CAPTION
\titleformat{\section}
  {\normalfont\fontsize{15}{18}\selectfont\bfseries}{\thesection.}{0.6em}{}
\titleformat{\subsection}
  {\normalfont\fontsize{14}{17}\selectfont\bfseries}{\thesubsection.}{0.6em}{}
\titleformat{\subsubsection}
  {\normalfont\fontsize{13}{16}\selectfont\bfseries\itshape}{\thesubsubsection.}{0.6em}{}
\titlespacing*{\section}{0pt}{18pt plus 4pt minus 2pt}{8pt plus 2pt}
\titlespacing*{\subsection}{0pt}{12pt plus 3pt minus 2pt}{6pt plus 2pt}
\titlespacing*{\subsubsection}{0pt}{9pt plus 2pt minus 1pt}{4pt plus 1pt}

\pretocmd{\section}{\Needspace{6\baselineskip}}{}{}
\pretocmd{\subsection}{\Needspace{5\baselineskip}}{}{}
\pretocmd{\subsubsection}{\Needspace{4\baselineskip}}{}{}

\setcounter{secnumdepth}{3}
\setcounter{tocdepth}{3}

\captionsetup{font=small,labelfont=bf,labelsep=period,skip=6pt}
\captionsetup[table]{position=above}
\captionsetup[figure]{position=below}

\newbool{rs@lists}
\newcommand\IncludeLists{\booltrue{rs@lists}}

% 6. BẢNG, KHỐI YÊU CẦU, CODE--
\renewcommand{\arraystretch}{1.25}
\setlength{\tabcolsep}{5pt}
% Trong bảng: chữ nhỏ hơn và giãn dòng đơn
\AtBeginEnvironment{tabular}{\small\setstretch{1}}
\AtBeginEnvironment{tabularx}{\small\setstretch{1}}
\AtBeginEnvironment{longtable}{\small\setstretch{1}}

\newcolumntype{L}[1]{>{\raggedright\arraybackslash}p{#1}}
\newcolumntype{Y}{>{\raggedright\arraybackslash}X}
% Dòng tiêu đề bảng: \hrow \hc{Cột 1} & \hc{Cột 2} \\ \hline
\newcommand\hrow{\rowcolor{rstablehead}}
\newcommand\hc[1]{\textbf{#1}}
% Độ rộng còn lại cho cột cuối: \restwidth{tổng độ rộng các cột khác}{số cột}
% (dùng được cả trong sections/: p{\restwidth{7cm}{4}})
\newcommand\restwidth[2]{\dimexpr\linewidth-#1-\numexpr2*#2\relax\tabcolsep-\numexpr#2+1\relax\arrayrulewidth\relax}

% Bảng danh sách yêu cầu: 4 cột Mã | Nội dung | Ưu tiên | Truy vết
% \begin{reqtable}{Chú thích}{nhãn}  hàng...\\ \hline  \end{reqtable}
\newenvironment{reqtable}[2]{%
  \begin{longtable}{|L{2.2cm}|p{\restwidth{7cm}{4}}|L{2cm}|L{2.8cm}|}
  \caption{#1}\label{#2}\\ \hline
  \hrow \hc{Mã} & \hc{Nội dung} & \hc{Ưu tiên} & \hc{Truy vết} \\ \hline
  \endfirsthead
  \multicolumn{4}{l}{\small\itshape (tiếp bảng trước)}\\ \hline
  \hrow \hc{Mã} & \hc{Nội dung} & \hc{Ưu tiên} & \hc{Truy vết} \\ \hline
  \endhead
}{\end{longtable}}

% Khối đặc tả một mục (yêu cầu chức năng, endpoint API, message...):
% \begin{specblock}{Mã hoặc tiêu đề}{Tên}  \frrow{Nhãn}{Nội dung} ...  \end{specblock}
\newenvironment{specblock}[2]{%
  \par\addvspace{8pt}\noindent
  \begin{tabular}{|>{\bfseries\raggedright\arraybackslash\columncolor{rstablehead}}p{3.3cm}|p{\restwidth{3.3cm}{2}}|}
  \hline
  \multicolumn{2}{|>{\columncolor{rstablehead}}l|}{\textbf{#1 -- #2}} \\ \hline
}{\end{tabular}\par\addvspace{4pt}}
\newcommand\frrow[2]{#1 & #2 \\ \hline}
% frspec là tên cũ của specblock, giữ lại để SRS hiện có không phải sửa
\newenvironment{frspec}[2]{\begin{specblock}{#1}{#2}}{\end{specblock}}

\lstset{basicstyle=\ttfamily\small,breaklines=true,frame=single,
  numbers=left,numberstyle=\tiny,xleftmargin=1.6em,showstringspaces=false,
  captionpos=b,backgroundcolor=\color{rscodebg},columns=fullflexible,
  keepspaces=true}

% ------------------------------------------------------------
% 7. TIỆN ÍCH: ĐÁNH DẤU TODO
% ------------------------------------------------------------
\newcounter{rs@todo}
% \texorpdfstring giúp \todo dùng được cả trong tiêu đề mục (bookmark PDF)
\DeclareRobustCommand\todo[1]{\texorpdfstring{\leavevmode\stepcounter{rs@todo}{\color{red}\bfseries[TODO: #1]}}{[TODO: #1]}}
\AtEndDocument{\ifnum\value{rs@todo}>0
  \ClassWarningNoLine{rasora}{Còn TODO chưa xử lý (đếm được \arabic{rs@todo} lần xuất hiện)}\fi}

% ------------------------------------------------------------
% 8. TRANG BÌA, KIỂM SOÁT TÀI LIỆU, MỤC LỤC
% ------------------------------------------------------------
\newcommand\rs@fronttitle[1]{{\normalfont\fontsize{15}{18}\selectfont\bfseries #1\par}\vspace{6pt}}

\newcommand\rs@cover{%
  \begin{titlepage}
  \thispagestyle{empty}
  \centering
  {\large\bfseries \MakeUppercase{\ProjectOrg}\par}
  {\large \ProjectFaculty\par}
  \vspace{4pt}\rule{\linewidth}{0.8pt}
  \vspace{3cm}
  {\large Dự án \textbf{\ProjectName}\par}
  \vspace{1cm}
  {\fontsize{26}{32}\selectfont\bfseries\color{rsaccent} \rs@doctitle\par}
  \ifdefempty{\rs@docsubtitle}{}{\vspace{4pt}{\large\itshape \rs@docsubtitle\par}}
  \vspace{1cm}
  {\large Mã tài liệu: \textbf{\rs@docid}\par}
  \vfill
  \begin{tabular}{r@{\hspace{0.8em}}l}
    Phiên bản:  & \textbf{\rs@docversion} \\
    Trạng thái: & \textbf{\rs@docstatus} \\
    Cập nhật:   & \textbf{\rs@lastdate}
  \end{tabular}
  \vspace{1.2cm}\par
  {\normalsize Giảng viên hướng dẫn: \ProjectSupervisor\par
   Nhóm thực hiện: \ProjectTeam\par}
  \end{titlepage}}

\newcommand\rs@control{%
  \rs@fronttitle{Kiểm soát tài liệu}
  \noindent
  \begin{tabular}{|>{\bfseries\columncolor{rstablehead}}p{4cm}|p{\restwidth{4cm}{2}}|}
    \hline
    Mã tài liệu   & \rs@docid \\ \hline
    Tên tài liệu  & \rs@doctitle \\ \hline
    Dự án         & \ProjectName \\ \hline
    Phiên bản     & \rs@docversion \\ \hline
    Trạng thái    & \rs@docstatus \\ \hline
    Cập nhật lần cuối & \rs@lastdate \\ \hline
    Document Owner & \rs@docowner \\ \hline
  \end{tabular}
  \vspace{12pt}\par
  \noindent
  \begin{tabular}{|L{4cm}|p{\restwidth{9cm}{4}}|L{2.5cm}|L{2.5cm}|}
    \hline
    \hrow \hc{Vai trò} & \hc{Họ tên} & \hc{Xác nhận} & \hc{Ngày} \\ \hline
    Tác giả           & \rs@docauthors  & & \\ \hline
    Người review      & \rs@docreviewer & & \\ \hline
    Người phê duyệt   & \rs@docapprover & & \\ \hline
  \end{tabular}
  \vspace{16pt}\par
  \rs@fronttitle{Lịch sử thay đổi}
  \noindent
  \begin{longtable}{|L{2.2cm}|L{2.4cm}|L{3cm}|p{\restwidth{9.6cm}{5}}|L{2cm}|}
    \hline
    \hrow \hc{Phiên bản} & \hc{Ngày} & \hc{Tác giả} & \hc{Nội dung thay đổi} & \hc{Jira} \\ \hline
    \endhead
    \rs@revrows
  \end{longtable}}

% \MakeFrontMatter: bìa, kiểm soát tài liệu + lịch sử thay đổi, mục lục
\newcommand\MakeFrontMatter{%
  \rs@cover
  \pagenumbering{roman}\setcounter{page}{1}
  \rs@control
  \clearpage
  \tableofcontents
  \ifbool{rs@lists}{\clearpage\listoffigures\clearpage\listoftables}{}
  \clearpage
  \setcounter{table}{0}% longtable của Lịch sử thay đổi luôn tăng bộ đếm, nên đặt lại
  \pagenumbering{arabic}\setcounter{page}{1}}