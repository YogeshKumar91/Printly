from pathlib import Path
import textwrap

import cairosvg
import matplotlib.pyplot as plt
from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parent
OUT = ROOT / "output"
OUT.mkdir(exist_ok=True)

STUDENT = "[Student Name]"
REGNO = "[Registration Number]"
INSTRUCTOR = "Mr. Amit Koyal"
GITHUB = "https://github.com/YogeshKumar91/Printly"
LIVE = "https://printly-0fyr.onrender.com/"
LIVE_LABEL = "printly-0fyr.onrender.com"
PDF_PATH = OUT / "Printly_Project_Report.pdf"
DOCX_PATH = OUT / "Printly_Project_Report.docx"


def make_logo():
    source = OUT / "lpu-logo.svg"
    target = OUT / "lpu-logo-converted.png"
    if source.exists():
        cairosvg.svg2png(url=str(source), write_to=str(target), output_width=820)
    return target if target.exists() else OUT / "lpu-logo.png"


def make_diagram(filename, title, boxes, arrows, figsize=(9, 5.2)):
    path = OUT / filename
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 7)
    ax.axis("off")
    for x, y, width, height, heading, detail in boxes:
        ax.add_patch(plt.Rectangle(
            (x, y), width, height, facecolor="#edf3f0",
            edgecolor="#385448", linewidth=1.5, joinstyle="round"
        ))
        ax.text(x + width / 2, y + height * 0.67, heading,
                ha="center", va="center", fontsize=10, weight="bold", color="#20352b")
        ax.text(x + width / 2, y + height * 0.32, detail,
                ha="center", va="center", fontsize=8, color="#394b42", wrap=True)
    for start, end, label in arrows:
        ax.annotate("", xy=end, xytext=start, arrowprops={
            "arrowstyle": "->", "lw": 1.3, "color": "#63766c"
        })
        ax.text((start[0] + end[0]) / 2, (start[1] + end[1]) / 2 + 0.16,
                label, ha="center", va="center", fontsize=7, color="#37483f",
                bbox={"facecolor": "white", "edgecolor": "none", "pad": 1.5})
    ax.set_title(title, fontsize=12, color="#20352b", pad=12)
    fig.tight_layout()
    fig.savefig(path, dpi=180, bbox_inches="tight")
    plt.close(fig)
    return path


def make_dfd():
    return make_diagram(
        "dfd.png",
        "Printly System Context and Data Flow",
        [
            (0.25, 3.0, 2.0, 1.25, "Student", "Account and print request"),
            (4.0, 4.7, 2.15, 1.25, "Printly Web App", "React UI and Express auth API"),
            (7.75, 3.0, 2.0, 1.25, "Print-desk staff", "Review queue and mark ready"),
            (4.0, 0.65, 2.15, 1.25, "MongoDB", "User accounts only"),
            (0.4, 0.65, 2.0, 1.25, "Browser storage", "Orders, profile, notifications"),
        ],
        [
            ((2.25, 3.75), (4.0, 5.15), "Sign in / requests"),
            ((4.0, 4.95), (2.25, 3.5), "Status and history"),
            ((6.15, 5.15), (7.75, 3.75), "Queue view"),
            ((7.75, 3.45), (6.15, 4.9), "Ready action"),
            ((4.8, 4.7), (4.8, 1.9), "Account reads/writes"),
            ((4.0, 2.0), (2.4, 2.0), "Client state"),
        ],
    )


def make_er():
    return make_diagram(
        "er.png",
        "Printly Account and Client-State Model",
        [
            (0.6, 4.7, 2.45, 1.35, "USER collection", "MongoDB: name, email, passwordHash, role"),
            (3.8, 4.7, 2.45, 1.35, "ORDER record", "Browser storage: file, options, status"),
            (6.95, 4.7, 2.45, 1.35, "NOTIFICATION", "Browser storage: title, body, read"),
            (3.8, 1.0, 2.45, 1.35, "PROFILE / THEME", "Browser storage: contact and display choices"),
        ],
        [
            ((3.05, 5.35), (3.8, 5.35), "account identity in app"),
            ((6.25, 5.35), (6.95, 5.35), "order events"),
            ((5.0, 4.7), (5.0, 2.35), "same browser"),
        ],
    )


def make_architecture():
    return make_diagram(
        "architecture.png",
        "Printly Application Architecture",
        [
            (0.35, 4.55, 2.0, 1.3, "React client", "Pages, routes, forms, UI state"),
            (4.0, 4.55, 2.0, 1.3, "Express server", "Auth API and static build"),
            (7.6, 4.55, 2.0, 1.3, "MongoDB", "User documents"),
            (0.35, 1.0, 2.0, 1.3, "Browser storage", "Orders, profile, theme, notices"),
            (4.0, 1.0, 2.0, 1.3, "Render", "Production web service"),
            (7.6, 1.0, 2.0, 1.3, "GitHub", "Source repository"),
        ],
        [
            ((2.35, 5.2), (4.0, 5.2), "same-origin API"),
            ((6.0, 5.2), (7.6, 5.2), "Mongoose"),
            ((1.35, 4.55), (1.35, 2.3), "local state"),
            ((5.0, 2.3), (5.0, 4.55), "serves app"),
            ((7.6, 1.65), (6.0, 1.65), "deploy source"),
        ],
    )


def make_order_flow():
    return make_diagram(
        "order-flow.png",
        "Print Order Lifecycle",
        [
            (0.45, 3.0, 2.0, 1.3, "Queued", "Order created"),
            (3.0, 3.0, 2.0, 1.3, "Printing", "Production started"),
            (5.55, 3.0, 2.0, 1.3, "Ready to collect", "Pickup notification"),
            (8.0, 3.0, 1.7, 1.3, "Collected", "Workflow complete"),
        ],
        [
            ((2.45, 3.65), (3.0, 3.65), "staff advances"),
            ((5.0, 3.65), (5.55, 3.65), "ready"),
            ((7.55, 3.65), (8.0, 3.65), "collection"),
        ],
    )


def make_route_map():
    return make_diagram(
        "route-map.png",
        "User and Administrator Route Groups",
        [
            (0.4, 4.7, 2.3, 1.2, "Authentication", "/login, /admin/login"),
            (3.8, 4.7, 2.3, 1.2, "Student area", "/dashboard, /orders, /history"),
            (7.2, 4.7, 2.3, 1.2, "Admin area", "/admin, /admin/shop, /admin/history"),
            (2.0, 1.1, 2.3, 1.2, "Shared pages", "/reports, /settings, /about"),
            (5.8, 1.1, 2.3, 1.2, "Guard", "Server-verified role and session"),
        ],
        [
            ((2.7, 5.3), (3.8, 5.3), "user role"),
            ((6.1, 5.3), (7.2, 5.3), "admin role"),
            ((5.0, 4.7), (6.3, 2.3), "protected route"),
            ((7.2, 4.8), (7.0, 2.3), "role check"),
            ((3.15, 4.7), (3.15, 2.3), "authenticated"),
        ],
    )


def make_deployment():
    return make_diagram(
        "deployment.png",
        "Production Deployment View",
        [
            (0.4, 4.65, 2.2, 1.25, "Browser", "HTTPS client"),
            (3.9, 4.65, 2.2, 1.25, "Render service", "Express and built React assets"),
            (7.4, 4.65, 2.2, 1.25, "MongoDB Atlas", "User account data"),
            (3.9, 1.05, 2.2, 1.25, "Environment config", "URI, session secret, admin seed"),
        ],
        [
            ((2.6, 5.25), (3.9, 5.25), "HTTPS"),
            ((6.1, 5.25), (7.4, 5.25), "database connection"),
            ((5.0, 2.3), (5.0, 4.65), "runtime settings"),
        ],
    )


def make_dashboard_crop():
    source = OUT / "dashboard.png"
    target = OUT / "dashboard-report-crop.png"
    if source.exists():
        with Image.open(source) as image:
            crop = image.convert("RGB").crop((0, 0, image.width, min(950, image.height)))
            framed = Image.new("RGB", (crop.width, crop.height + 100), "white")
            framed.paste(crop, (0, 0))
            framed.save(target)
    return target


LOGO = make_logo()
DFD = make_dfd()
ER = make_er()
ARCHITECTURE = make_architecture()
ORDER_FLOW = make_order_flow()
ROUTE_MAP = make_route_map()
DEPLOYMENT = make_deployment()
DASHBOARD_CROP = make_dashboard_crop()


def P(text):
    return ("p", text)


def B(*items):
    return ("bullets", list(items))


def T(headers, rows, widths=None):
    return ("table", (headers, rows, widths))


def I(path, caption, width=6.2, max_height=5.8):
    return ("image", (path, caption, width, max_height))


def CODE(text):
    return ("code", text)


def CAP(text):
    return ("caption", text)


PAGE_SPECS = [
    ("DECLARATION", [
        P("I hereby declare that the project work entitled \"Printly\" is an authentic record of my academic work carried out in Computer Science and Engineering at Lovely Professional University, Phagwara, under the guidance of Mr. Amit Koyal."),
        P("The report describes the design and implementation observed in the Printly project repository. Project-specific implementation details are presented for academic evaluation."),
        P(STUDENT),
        P(REGNO),
        P("Date: ____________________"),
        P("This is to certify that the statement made above is correct."),
        P(INSTRUCTOR),
    ]),
    ("ACKNOWLEDGEMENT", [
        P("I express my sincere gratitude to Mr. Amit Koyal for his guidance, encouragement, and constructive feedback during the development of this project."),
        P("I am thankful to Lovely Professional University and the Lovely School of Computer Science and Engineering for providing an academic environment in which to study software design and full-stack web development."),
        P("I also acknowledge the authors and maintainers of the frameworks and services used in Printly, as well as the project repository and deployed application used as implementation references."),
        P("Finally, I thank everyone who contributed feedback and helped shape the requirements for a clearer campus printing workflow."),
        P(STUDENT),
    ]),
    ("TABLE OF CONTENTS - PART I", [
        T(["DESCRIPTION", "PAGE"], [
            ("Declaration", "2"), ("Acknowledgement", "3"),
            ("Table of Contents - Part I", "4"), ("Table of Contents - Part II", "5"),
            ("List of Figures", "6"), ("List of Tables", "7"),
            ("1. Profile of the Problem (Introduction)", "8-11"),
            ("  1.1 Overview and Purpose", "8"), ("  1.2 Objectives and Motivation", "9"),
            ("  1.3 Problem Statement and Scope", "10"), ("  1.4 Impact, Audience, Technology", "11"),
            ("2. Existing System", "12-15"), ("  2.1 Current Practices and Tools", "12"),
            ("  2.2 Limitations", "13"), ("  2.3 Need and Comparison", "14"),
            ("  2.4 Existing-System Conclusion", "15"),
        ], [5.65, 0.9]),
    ]),
    ("TABLE OF CONTENTS - PART II", [
        T(["DESCRIPTION", "PAGE"], [
            ("3. Problem Analysis", "16-19"), ("  3.1 Definition and Objectives", "16"),
            ("  3.2 Scope and Proposed Solution", "17"), ("  3.3 Project Plan", "18"),
            ("  3.4 Risks and Feasibility", "19"),
            ("4. Software Requirement Analysis", "20-24"), ("  4.1 General Description", "20"),
            ("  4.2 Functional Requirements", "21-22"), ("  4.3 Non-functional Requirements", "23"),
            ("  4.4 Software and Hardware Requirements", "24"),
            ("5. Design", "25-28"), ("  5.1 Data Flow Diagram", "25"),
            ("  5.2 Data Model and Schema", "26-28"),
            ("6. Code Design and Implementation", "29-39"), ("  6.1 Architecture and Modules", "29-32"),
            ("  6.2 Project Snapshots and Workflow", "33-39"),
            ("7. Conclusion", "40"), ("Bibliography", "41"),
        ], [5.65, 0.9]),
    ]),
    ("LIST OF FIGURES", [
        T(["FIGURE", "PAGE"], [
            ("5.1 Printly system context and data flow", "25"),
            ("5.2 Account and client-state model", "26"),
            ("6.1 Application architecture", "29"),
            ("6.2 Print order lifecycle", "32"),
            ("6.2.4 Staff-facing lifecycle reference", "37"),
            ("6.3 User and administrator route groups", "38"),
            ("6.4 Production deployment view", "39"),
            ("6.2.1 Sign-in interface", "33"),
            ("6.2.2 Registration interface", "34"),
            ("6.2.3 Student dashboard", "35"),
        ], [5.65, 0.9]),
    ]),
    ("LIST OF TABLES", [
        T(["TABLE", "PAGE"], [
            ("4.1 User roles and responsibilities", "20"),
            ("4.2 Functional requirements", "21"),
            ("4.3 Staff, status, and history requirements", "22"),
            ("4.4 Non-functional requirements", "23"),
            ("4.5 Software and hardware requirements", "24"),
            ("5.1 Persistent and browser-managed data", "26"),
            ("5.2 User collection fields", "27"),
            ("5.3 Browser storage keys", "28"),
            ("6.1 Application module responsibilities", "29"),
            ("6.2 Authentication API routes", "30"),
            ("6.3 Main frontend routes", "31"),
            ("6.4 Print options and status transitions", "32"),
            ("6.5 Verification checklist", "40"),
        ], [5.65, 0.9]),
    ]),
    ("1. Profile of the Problem (Introduction)", [
        ("h2", "1.1 Overview of the Project"),
        P("Printly is a web-based campus printing interface intended to bring common print-desk activities into one place. Students can review printing information, submit a document request, choose print options, and follow the displayed order status. Staff receive a separate administration workspace for reviewing the production queue."),
        P("The project combines a React single-page interface with an Express server. The server provides authentication endpoints and serves the production frontend. MongoDB stores account records; the current client implementation stores print-order records, notifications, profile preferences, and theme selection in the browser."),
        ("h2", "1.2 Purpose"),
        P("The purpose is to make the request-to-pickup journey easier to understand for students and easier to coordinate for print-desk staff. Printly presents pricing and fulfilment choices before submission and uses a consistent set of lifecycle labels."),
        B("Provide a recognizable online entry point for campus printing.", "Reduce repeated verbal questions about whether a job is queued, printing, ready, or collected.", "Present the request options and estimated amount before an order is placed."),
    ]),
    ("1.3 Objectives and Motivation", [
        ("h2", "1.3 Objectives"),
        B("Build a responsive, accessible web interface for student and administrator roles.", "Provide account registration, sign-in, session verification, and sign-out.", "Present a print-order form with document selection, page count, colour, binding, timing, and cost estimate.", "Represent print progress with a clear, sequential status model.", "Provide dashboard, orders, history, reports, settings, and administration views.", "Document deployment configuration without exposing credentials."),
        ("h2", "1.4 Motivation"),
        P("Campus printing is time-sensitive: a student may need to know whether a document is ready before travelling to the desk. A shared digital interface can make the steps and available information more visible than separate messages or a paper queue."),
        P("The project also provides a practical full-stack learning exercise. It demonstrates component-based UI development, server-backed identity, role checks, browser persistence, data modelling, and cloud deployment within a familiar university service context."),
    ]),
    ("1.5 Problem Statement and Scope", [
        ("h2", "1.5 Problem Statement"),
        P("Students and print-desk staff need a consistent way to exchange print-job details and communicate progress. When requests are handled across informal channels, information such as file name, page count, finish, urgency, and current status may be scattered or unclear."),
        P("The project problem is to design an understandable digital workflow that captures the print options, calculates an estimate, exposes progress states, and provides staff with a queue-oriented view while keeping user authentication distinct from client-side order data."),
        ("h2", "1.6 Scope"),
        B("Included: account access, student-facing order interface, administrative views, price estimates, lifecycle presentation, history and reporting screens, and responsive styling.", "Not included in the observed implementation: physical printer integration, online payment processing, a centralized server-side order database, or a production file-storage service.", "Deployment and identity configuration are represented through environment-based settings; secret values are intentionally excluded from this report."),
    ]),
    ("1.7 Impact, Audience, and Technologies", [
        ("h2", "1.7 Expected Impact"),
        P("Printly is designed to improve clarity rather than replace the print desk itself. Its potential impact is a more predictable student experience, better visibility of work in progress, fewer repetitive status enquiries, and a consistent set of order details for desk staff."),
        ("h2", "1.8 Target Audience"),
        T(["USER GROUP", "NEED", "PRINTLY SUPPORT"], [
            ("Student", "Submit and track print work", "Order form, estimate, order list, history"),
            ("Administrator", "Review queue and notify pickup", "Role-specific queue and status action"),
            ("Project maintainer", "Configure and deploy service", "Node environment settings and build"),
        ], [1.35, 2.25, 2.95]),
        ("h2", "1.9 Technology Summary"),
        P("The frontend uses React 19, React Router, and Vite. The server uses Node.js, Express 5, Mongoose, MongoDB, JSON Web Tokens, bcryptjs, cookie-parser, and express-rate-limit. Render is the named deployment host in the project documentation."),
    ]),
    ("2. Existing System", [
        ("h2", "2.1 Overview of Existing Practices"),
        P("In a small campus print service, requests may be accepted in person, through email or messaging applications, or through a shared document. A staff member then checks the file, confirms options, prints it, and informs the student when collection is possible."),
        P("These approaches can be adequate for low request volume but rely on students and staff remembering which channel contains the latest information. A verbal update may not be visible to another staff member, and a message thread may not provide a simple overview of all active jobs."),
        ("h2", "2.2 Common Supporting Tools"),
        B("Email and chat for document transfer and clarification.", "Paper slips or spreadsheets for recording the queue.", "Manual payment or pricing confirmation at the counter.", "Direct contact with the print desk for pickup status."),
    ]),
    ("2.2 Existing-System Limitations", [
        P("The limitations below describe common manual or fragmented workflows that the project seeks to improve; they are not claims about a specific university vendor system."),
        T(["AREA", "POTENTIAL LIMITATION", "EFFECT"], [
            ("Request details", "Options recorded in separate messages", "More clarification may be needed"),
            ("Status visibility", "Status shared verbally or in chat", "Student cannot easily check later"),
            ("Queue overview", "Paper notes or separate lists", "Harder to scan active work"),
            ("History", "No consistent search by order details", "Past requests are difficult to revisit"),
            ("Access", "Informal access to files and updates", "Privacy boundaries may be unclear"),
            ("Cost", "Price confirmed after selecting options", "Limited advance planning"),
        ], [1.25, 2.75, 2.55]),
        P("These issues become more noticeable during busy periods, when staff must answer questions while also preparing print jobs."),
    ]),
    ("2.3 Need for a New System and Project Scope", [
        ("h2", "2.3 Why a Digital System Is Needed"),
        P("A dedicated interface can present request fields consistently, calculate a visible estimate, and define the order states in one workflow. A role-aware staff workspace can show open work separately from the student’s personal view."),
        ("h2", "2.4 Scope of Printly"),
        B("A browser-based student interface with account sign-in and registration.", "An administrator sign-in mode and protected administration routes.", "An order form with file selection and print preferences.", "Order summary, history, reporting, profile settings, and theme preference views.", "A server-backed account store with browser-side order and notification state in the current implementation."),
        P("The distinction between persistent account data and browser-local print records is material: browser-local records are not a shared, authoritative queue across devices."),
    ]),
    ("2.5 Key Differences and Existing-System Conclusion", [
        T(["CAPABILITY", "FRAGMENTED WORKFLOW", "PRINTLY INTERFACE"], [
            ("Request", "Free-form message or counter discussion", "Structured form and option summary"),
            ("Estimate", "Manual clarification", "Calculated estimate shown in the interface"),
            ("Status", "Ask the desk", "Named lifecycle states"),
            ("Staff view", "Separate paper or message lists", "Administrator queue screens"),
            ("Account", "May be informal", "MongoDB-backed account and signed session"),
            ("Data sharing", "Depends on the channel", "Order state currently remains browser-local"),
        ], [1.3, 2.75, 2.5]),
        ("h2", "2.6 Conclusion"),
        P("Printly addresses the presentation and coordination problems of a fragmented workflow. The interface provides a clear foundation, while shared order persistence and production file storage remain important areas for future implementation."),
    ]),
    ("3. Problem Analysis", [
        ("h2", "3.1 Problem Definition"),
        P("The core problem is the lack of a single, understandable request lifecycle for campus printing. Students need a reliable way to provide job requirements and check progress. Staff need a manageable queue and a clear point at which a completed document is ready for collection."),
        ("h2", "3.2 Objectives of Analysis"),
        B("Identify the actors and information exchanged during a print request.", "Separate authentication and authorization concerns from print-order state.", "Define functional and quality requirements for the current project scope.", "Identify implementation boundaries that affect shared access and persistence.", "Establish a basis for later testing and feature extension."),
        T(["ACTOR", "PRIMARY RESPONSIBILITY"], [
            ("Student", "Enter print options and check personal activity"),
            ("Administrator", "Review open work and mark a job ready"),
            ("Application", "Validate session, present workflow, calculate estimate"),
        ], [1.55, 5.0]),
    ]),
    ("3.3 Project Scope and Proposed Solution", [
        ("h2", "3.3 Project Scope"),
        P("The project focuses on the web application and its request-management experience. The user interface covers access, order setup, order overview, history, reporting, settings, and informational pages. The administration interface provides a view of active work and status actions."),
        ("h2", "3.4 Proposed Solution"),
        P("The proposed solution is a React single-page application served by an Express process. Authentication requests are handled by the server, which validates credentials against MongoDB and issues a signed, HTTP-only session cookie. The React application uses the returned account information to select the correct user experience."),
        P("In the current code, print orders, notifications, profile values, and theme selection are saved in localStorage. This supports a local demonstration but does not provide a centralized, multi-user order database. A server-backed order service is the principal next step for operational use."),
    ]),
    ("3.5 Project Plan", [
        T(["PHASE", "ACTIVITY", "OUTPUT"], [
            ("1. Discovery", "Review campus print workflow and user groups", "Problem statement and scope"),
            ("2. Requirements", "Identify roles, actions, states, and quality needs", "Requirements catalogue"),
            ("3. Design", "Plan routes, layout, data flow, and persistence", "Architecture and diagrams"),
            ("4. Implementation", "Build React views and Express authentication", "Working application structure"),
            ("5. Integration", "Connect account API and browser-side workflow state", "Integrated user experience"),
            ("6. Verification", "Review interactions, security boundaries, and layout", "Validation checklist"),
            ("7. Deployment", "Build frontend and configure hosted runtime", "Published project"),
        ], [1.15, 3.25, 2.15]),
        P("The phases are presented as a logical project sequence. This report does not claim that a formal test suite or production printer integration has been executed."),
    ]),
    ("3.6 Risks and Feasibility", [
        T(["RISK OR CONSTRAINT", "IMPACT", "MITIGATION / NEXT STEP"], [
            ("Orders remain browser-local", "Different devices do not share an authoritative queue", "Create authenticated server-side order endpoints"),
            ("Upload handler not present in observed API", "The order form's upload request needs server integration", "Implement and test validated storage endpoint"),
            ("Temporary browser storage loss", "Local order history can be cleared with browser data", "Persist order records on the server"),
            ("Secret misconfiguration", "Authentication or database startup may fail", "Validate environment settings; keep them private"),
            ("Queue concurrency", "Two staff actions may conflict", "Add server-side status validation and audit trail"),
        ], [1.75, 2.15, 2.65]),
        ("h2", "3.7 Feasibility"),
        P("The frontend and account service are technically feasible with the current JavaScript stack. Operational feasibility depends on connecting the order workflow and file handling to shared server-side services, then validating role permissions and recovery behavior."),
    ]),
    ("4. Software Requirement Analysis", [
        ("h2", "4.1 General Description"),
        P("Printly is a web application with a browser interface and a Node.js server. It is intended for students placing print requests and authorized desk administrators reviewing production work. It depends on a modern browser, network access, a running Express service, and a reachable MongoDB instance for account operations."),
        ("h2", "Product Perspective"),
        P("The React application communicates with same-origin authentication endpoints. Express serves the built application and responds to authentication requests; Mongoose connects the account model to MongoDB. User-facing order and preference state is currently managed in the browser."),
        ("h2", "User Classes"),
        CAP("Table 4.1 - User roles and responsibilities"),
        T(["ROLE", "ACCESS NEED"], [
            ("Student", "Use personal print and account pages"),
            ("Administrator", "Use protected staff queue and reporting routes"),
        ], [1.55, 5.0]),
        P("The administrator account may be seeded from environment configuration at server startup. Secret values are not included in this report."),
    ]),
    ("4.2 Functional Requirements - Account and Order Entry", [
        CAP("Table 4.2 - Functional requirements: account and order entry"),
        T(["ID", "FUNCTIONAL REQUIREMENT"], [
            ("FR-01", "The system shall allow a student to register with a name, valid email, and password meeting server validation."),
            ("FR-02", "The system shall authenticate users and administrators using an account type and credentials."),
            ("FR-03", "The system shall expose the current authenticated account and support sign-out."),
            ("FR-04", "The order interface shall allow document selection and collect page count, colour, binding, and requested timing."),
            ("FR-05", "The order interface shall display an estimated price based on the selected options."),
            ("FR-06", "The system shall show order information and its current status in student-facing views."),
        ], [0.85, 5.7]),
        P("Requirements describe intended user-visible behavior. Account routes are implemented on the server; order records are managed in browser state in the current code."),
    ]),
    ("4.3 Functional Requirements - Staff, Status, and History", [
        CAP("Table 4.3 - Functional requirements: staff, status, and history"),
        T(["ID", "FUNCTIONAL REQUIREMENT"], [
            ("FR-07", "The system shall restrict administrator routes to an authenticated administrator role."),
            ("FR-08", "The administrator workspace shall group open print work by lifecycle status."),
            ("FR-09", "An administrator shall be able to mark an eligible order ready for collection."),
            ("FR-10", "The interface shall present a notification when an order is marked ready."),
            ("FR-11", "Students shall be able to review order history and filter the order list by status or file name."),
            ("FR-12", "The interface shall provide reports, profile settings, and a theme preference."),
            ("FR-13", "The application shall handle unknown API routes with a not-found response."),
        ], [0.85, 5.7]),
        P("The current lifecycle includes Queued, Printing, Ready to collect, and Collected. The administration interaction in the current interface can mark an open request ready directly."),
    ]),
    ("4.4 Non-functional Requirements", [
        CAP("Table 4.4 - Non-functional requirements"),
        T(["QUALITY", "REQUIREMENT / DESIGN EXPECTATION"], [
            ("Usability", "Use clear labels, visible estimates, responsive layouts, and readable status cues."),
            ("Security", "Hash passwords, use a signed session cookie, verify sessions on the server, and check administrator roles."),
            ("Privacy", "Return only public user fields; do not expose password hashes or environment secrets."),
            ("Reliability", "Report authentication and startup failures rather than silently granting access."),
            ("Performance", "Keep API request size bounded and limit repeated authentication requests."),
            ("Maintainability", "Separate page components, shared UI components, and utility modules."),
            ("Compatibility", "Support a current browser with JavaScript and standard web storage enabled."),
        ], [1.3, 5.25]),
        P("These are system requirements and design targets; they are not claims of formal load, accessibility, or penetration testing."),
    ]),
    ("4.5 Software and Hardware Requirements", [
        CAP("Table 4.5 - Software and hardware requirements"),
        T(["CATEGORY", "REQUIREMENT"], [
            ("Client software", "Current Chrome, Firefox, Safari, or another standards-compliant browser"),
            ("Client hardware", "Laptop, desktop, tablet, or mobile device with network access"),
            ("Runtime", "Node.js and npm for development and server execution"),
            ("Frontend", "React 19, React Router, Vite"),
            ("Server", "Express 5, cookie-parser, express-rate-limit"),
            ("Persistence", "MongoDB-compatible service accessed through Mongoose"),
            ("Security", "bcryptjs for password hashing; jsonwebtoken for signed sessions"),
            ("Hosting", "Render deployment configured with private environment variables"),
        ], [1.5, 5.05]),
        P("Development uses the package scripts documented in the project: npm run dev for development, npm run build to create the frontend bundle, and npm start for server execution."),
    ]),
    ("5. Design - Data Flow Diagram", [
        P("The context diagram shows the student and print-desk staff interacting with the Printly web application. Authentication reads and writes user accounts through the Express and Mongoose connection. Print-order and preference state is currently managed in the client browser."),
        I(DFD, "Figure 5.1 - System context and data flow", 6.35, 4.9),
        P("A production design should move order records, status changes, and upload metadata behind authenticated server endpoints. Browser storage should be treated as convenience state, not as the authoritative shared record."),
    ]),
    ("5.2 Data Model and Persistence Boundaries", [
        P("Printly uses two distinct data locations in the inspected implementation: MongoDB for user accounts, and browser localStorage for print records and related preferences. The following diagram is a logical model of that boundary, not a claim that every entity is a MongoDB collection."),
        I(ER, "Figure 5.2 - Account and client-state model", 6.35, 4.45),
        CAP("Table 5.1 - Persistent and browser-managed data"),
        T(["DATA GROUP", "CURRENT LOCATION", "ROLE"], [
            ("User", "MongoDB User document", "Identity and role"),
            ("Orders", "Browser localStorage", "Print details and lifecycle"),
            ("Notifications", "Browser localStorage", "Status and desk messages"),
            ("Profile / theme", "Browser localStorage", "Display and contact preferences"),
        ], [1.45, 2.55, 2.55]),
    ]),
    ("5.3 User Collection Design", [
        P("The server defines a Mongoose User model. Account creation normalizes name and email, validates input, hashes the password, assigns the user role, and relies on a unique email index to reject duplicate accounts."),
        CAP("Table 5.2 - User collection fields"),
        T(["FIELD", "TYPE / CONSTRAINT", "PURPOSE"], [
            ("name", "String, required, trimmed, max 100", "Display name"),
            ("email", "String, required, unique, lower-case, max 254", "Account identifier"),
            ("passwordHash", "String, required, excluded by default", "bcrypt password digest"),
            ("role", "user or admin; required", "Authorization class"),
            ("createdAt", "Timestamp", "Creation time"),
            ("updatedAt", "Timestamp", "Last model update"),
        ], [1.35, 3.0, 2.2]),
        P("The public user response contains the identifier, name, email, and role. It does not return the password hash."),
    ]),
    ("5.4 Browser Storage Design", [
        P("The frontend serializes print workflow state to browser localStorage through a small utility module. The utility parses JSON and uses a fallback if stored data cannot be read; storage writes and removals are guarded to keep the interface usable where browser storage is unavailable."),
        CAP("Table 5.3 - Browser storage keys"),
        T(["KEY", "CONTENT", "NOTES"], [
            ("printly-orders", "Order objects", "Client-side; not shared across browsers"),
            ("printly-notifications", "Notification objects", "Read state and messages"),
            ("printly-profile", "Profile details", "User-facing settings"),
            ("printly-theme", "Light or dark", "Display preference"),
            ("printly-print-data-reset-v1", "Reset marker", "Controls one-time demo data reset"),
        ], [2.2, 2.15, 2.2]),
        P("Authentication is deliberately not restored from localStorage. The application asks the server to validate the HTTP-only session cookie at startup."),
    ]),
    ("6. Code Design and Implementation - Architecture", [
        P("The implementation is divided into browser presentation, server authentication, database account persistence, and client-side print state. React components own the route-level views; shared components provide layout and order cards; utility modules centralize authentication and browser storage."),
        I(ARCHITECTURE, "Figure 6.1 - Application architecture", 6.35, 4.55),
        CAP("Table 6.1 - Application module responsibilities"),
        T(["MODULE", "RESPONSIBILITY"], [
            ("src/pages", "Dashboard, orders, history, admin, reports, settings, information"),
            ("src/components", "Layout, order card, modal, transitions"),
            ("src/utils", "Auth requests, local storage, file-history request"),
            ("server/index.js", "Express routes, User model, cookie/session, startup"),
        ], [2.1, 4.45]),
    ]),
    ("6.1.1 Authentication API and Session Handling", [
        P("The Express API exposes account registration, login, current-account verification, logout, and a role-protected administrator session check. Authentication uses a JWT signed with a server-side secret and stored in an HTTP-only cookie."),
        CAP("Table 6.2 - Authentication API routes"),
        T(["METHOD / ROUTE", "PURPOSE", "ACCESS"], [
            ("POST /api/auth/register", "Validate and create student account", "Public"),
            ("POST /api/auth/login", "Check credentials and account type", "Public"),
            ("GET /api/auth/me", "Return the current public account", "Valid session"),
            ("POST /api/auth/logout", "Clear the session cookie", "Any"),
            ("GET /api/admin/session", "Confirm administrator role", "Administrator"),
        ], [2.4, 2.85, 1.3]),
        P("Passwords must contain at least eight characters and no more than 72 UTF-8 bytes. Authentication routes are rate-limited. Production cookies use the secure flag when NODE_ENV is production."),
    ]),
    ("6.1.2 Frontend Routes and State", [
        CAP("Table 6.3 - Main frontend routes"),
        T(["ROUTE GROUP", "EXAMPLE PATHS", "BEHAVIOR"], [
            ("Authentication", "/login, /admin/login", "Student or administrator sign-in; registration"),
            ("Student", "/dashboard, /orders, /history", "Personal print workflow"),
            ("Student settings", "/reports, /settings", "Summary and account preferences"),
            ("Information", "/about, /how-it-works, /contact", "Project and service information"),
            ("Administrator", "/admin, /admin/shop, /admin/history", "Protected staff workspace"),
            ("Administrator reports", "/admin/reports", "Queue summaries"),
        ], [1.45, 2.6, 2.5]),
        P("At application startup, the client calls the current-account endpoint. Product routes redirect unauthenticated visitors to sign-in; administrator paths require the returned role to be admin. Orders and notifications are managed in React state and synchronized to browser storage."),
    ]),
    ("6.1.3 Order Workflow and Price Calculation", [
        P("The order form accepts a document selection and gathers page count, colour mode, binding, and requested completion time. The displayed estimate combines a per-page printing cost, binding fee, and applicable urgency fee."),
        CAP("Table 6.4 - Print options and price rules"),
        T(["OPTION", "CURRENT RULE"], [
            ("Black and white", "INR 2 per page"),
            ("Colour", "INR 10 per page"),
            ("Stapled binding", "INR 20"),
            ("Spiral binding", "INR 35"),
            ("Priority, 30 minutes", "+INR 25"),
            ("Urgent, 20 minutes requested", "+INR 50; shop minimum is 30 minutes"),
        ], [2.45, 4.1]),
        I(ORDER_FLOW, "Figure 6.2 - Print order lifecycle", 6.35, 3.8),
        P("The current UI calls a local upload endpoint when an order is placed. The inspected Express server does not define an upload route, so document storage and end-to-end order submission require server integration before production use."),
    ]),
    ("6.2.1 User Sign-in Interface", [
        P("The sign-in screen is the entry point for returning students and staff. It distinguishes user and administrator access modes and provides email and password fields. Authentication is submitted to the server rather than relying on a browser-stored identity."),
        I(OUT / "login.png", "Figure 6.2.1 - Sign-in interface", 5.75, 5.9),
        B("The client displays authentication feedback returned by the API.", "Successful sign-in routes the user to the student dashboard or administrator workspace.", "The session is represented by an HTTP-only cookie."),
    ]),
    ("6.2.2 Student Registration Interface", [
        P("The registration view requests a name, email address, and password. The API validates the values, lower-cases the email, rejects an existing account, and stores a bcrypt hash rather than the submitted password."),
        I(OUT / "register.png", "Figure 6.2.2 - Registration interface", 4.15, 5.8),
        P("Registration creates a student-role account. Administrator creation is handled separately by configured server environment settings; the report intentionally omits all secret values."),
    ]),
    ("6.2.3 Student Dashboard", [
        P("The dashboard is the student's landing page. The captured view communicates print-desk operating hours, service availability, average production time, and standard per-page prices, with navigation to the order area."),
        I(DASHBOARD_CROP, "Figure 6.2.3 - Dashboard header and service information", 6.2, 4.9),
        P("Dashboard counts derive from the order state available to the current browser. They should not be interpreted as a server-wide campus queue in this implementation."),
    ]),
    ("6.2.4 Student Order and Data Lifecycle", [
        P("After the student fills out the form, the application creates an order object with an identifier, selected options, estimated cost, customer details, timestamp, and initial status. The object is placed in React state and saved under the printly-orders browser key."),
        B("The My Print Orders view displays activity totals and supports file-name search and status filtering.", "The History view summarizes active and collected records.", "Status updates and notifications are saved with the rest of the browser-managed print data.", "Clearing browser data or switching browsers can remove or hide these local records."),
        CODE("Order form -> React order state -> localStorage -> dashboard / orders / history"),
        P("A server-side Order model, ownership checks, status-transition validation, and durable file storage are recommended before the workflow is used as a shared service."),
    ]),
    ("6.2.5 Administrator Queue and Status Control", [
        P("The administrator workspace separates open work into queued, printing, and ready-for-pickup counts. An order card shows file and customer information when available, the requested print settings, status, and an action to mark the document ready."),
        B("The server exposes a protected administrator-session check.", "The client route also checks the returned account role before rendering administrator pages.", "The current order queue data is browser-local, so staff visibility depends on the state present in that browser.", "The interface creates a ready notification when the staff action is taken."),
        I(ORDER_FLOW, "Figure 6.2.4 - Staff-facing lifecycle reference", 6.1, 3.7),
        P("A production version should move queue reads and updates to authorized API routes and record who changed each status and when."),
    ]),
    ("6.2.6 History, Reports, Settings, and Navigation", [
        P("The remaining application pages support review and account preferences. History groups orders and displays identifying details and status; reports summarize order totals by status; settings allow the profile display values to be edited and provide a control to clear local order records."),
        I(ROUTE_MAP, "Figure 6.3 - User and administrator route groups", 6.35, 4.45),
        P("The route diagram describes the React route structure. Server-side authorization is authoritative for account and administrator capabilities; browser route checks are a presentation layer and do not replace server checks."),
    ]),
    ("6.2.7 Deployment and Configuration", [
        P("The production build is created with Vite and served as static assets by the Express process. The application connects to MongoDB during server startup and can seed an administrator account when both administrator environment values are configured."),
        I(DEPLOYMENT, "Figure 6.4 - Production deployment view", 6.35, 4.5),
        B("MONGODB_URI identifies the database connection and must remain private.", "SESSION_SECRET must contain at least 32 bytes of random data.", "ADMIN_EMAIL and ADMIN_PASSWORD are optional as a pair for initial administrator creation.", "Serve production over HTTPS so the session cookie can use the secure attribute."),
        P("The GitHub repository is the source reference and the requested Render URL is the live application link. Configuration values are intentionally not reproduced in the report."),
    ]),
    ("7. Conclusion", [
        P("Printly presents a clear campus-printing workflow through a responsive web interface and a server-backed account system. The project includes student and administrator experiences, account registration and authentication, print-option estimation, order status presentation, and supporting history, report, and settings views."),
        P("The implementation also has an important persistence boundary: account records are stored in MongoDB, while order, profile, notification, and theme data are held in browser storage. The server code reviewed for this report does not provide a shared order API or document upload route. Those capabilities are necessary to make the staff queue durable and consistent across devices."),
        CAP("Table 6.5 - Verification checklist"),
        T(["VERIFICATION AREA", "REVIEW CHECK"], [
            ("Account security", "Confirm password hashing, cookie flags, session validation, role checks"),
            ("Order workflow", "Validate option calculations and each allowed state change"),
            ("Persistence", "Confirm order records survive sign-out and are shared across devices"),
            ("File handling", "Validate file type, size, storage, retrieval, and access control"),
            ("Presentation", "Review responsive layout, empty states, errors, and navigation"),
        ], [1.75, 4.8]),
        P("Future development should add an authenticated server-side order service, secure file storage, audit history, explicit transition rules, and automated integration tests. These additions would turn the current demonstration workflow into a reliable multi-user campus service."),
    ]),
    ("BIBLIOGRAPHY", [
        P("Project and framework references consulted for the technology and implementation descriptions in this report:"),
        B("Printly source repository: " + GITHUB, "Printly live application: " + LIVE, "React documentation: https://react.dev/", "React Router documentation: https://reactrouter.com/", "Vite documentation: https://vite.dev/", "Node.js documentation: https://nodejs.org/", "Express documentation: https://expressjs.com/", "MongoDB documentation: https://www.mongodb.com/docs/", "Mongoose documentation: https://mongoosejs.com/docs/", "JSON Web Token introduction: https://jwt.io/introduction", "Render documentation: https://render.com/docs"),
        P("The project source and deployed interface were treated as the primary references for Printly-specific behavior. No credentials or private deployment settings are reproduced."),
    ]),
]


def add_hyperlink(paragraph, text, url):
    relationship_id = paragraph.part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), relationship_id)
    run = OxmlElement("w:r")
    properties = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "0563C1")
    properties.append(color)
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    properties.append(underline)
    run.append(properties)
    value = OxmlElement("w:t")
    value.text = text
    run.append(value)
    hyperlink.append(run)
    paragraph._p.append(hyperlink)


def set_cell_text(cell, text, bold=False, size=8.5):
    cell.text = ""
    paragraph = cell.paragraphs[0]
    paragraph.paragraph_format.space_after = Pt(1)
    run = paragraph.add_run(str(text))
    run.bold = bold
    run.font.size = Pt(size)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def add_doc_table(doc, payload):
    headers, rows, widths = payload
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for index, value in enumerate(headers):
        set_cell_text(table.rows[0].cells[index], value, True)
    for row in rows:
        cells = table.add_row().cells
        for index, value in enumerate(row):
            set_cell_text(cells[index], value)
    if widths:
        for row in table.rows:
            for index, width in enumerate(widths):
                row.cells[index].width = Inches(width)
    doc.add_paragraph().paragraph_format.space_after = Pt(1)


def add_doc_block(doc, block):
    kind, value = block
    if kind == "p":
        paragraph = doc.add_paragraph(value)
        paragraph.paragraph_format.space_after = Pt(5)
        paragraph.paragraph_format.line_spacing = 1.03
    elif kind == "caption":
        paragraph = doc.add_paragraph(value)
        paragraph.paragraph_format.space_before = Pt(1)
        paragraph.paragraph_format.space_after = Pt(3)
        paragraph.runs[0].italic = True
        paragraph.runs[0].font.size = Pt(8)
    elif kind == "bullets":
        for item in value:
            paragraph = doc.add_paragraph(style="List Bullet")
            paragraph.paragraph_format.space_after = Pt(2)
            paragraph.paragraph_format.line_spacing = 1.0
            paragraph.add_run(item)
    elif kind == "table":
        add_doc_table(doc, value)
    elif kind == "image":
        image_path, caption, max_width, max_height = value
        if not Path(image_path).exists():
            return
        with Image.open(image_path) as image:
            ratio = image.width / image.height
        width = min(max_width, max_height * ratio)
        paragraph = doc.add_paragraph()
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        paragraph.paragraph_format.space_after = Pt(1)
        paragraph.add_run().add_picture(str(image_path), width=Inches(width))
        caption_paragraph = doc.add_paragraph(caption)
        caption_paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        caption_paragraph.paragraph_format.space_after = Pt(4)
        caption_paragraph.runs[0].italic = True
        caption_paragraph.runs[0].font.size = Pt(8)
    elif kind == "code":
        paragraph = doc.add_paragraph()
        paragraph.paragraph_format.left_indent = Inches(0.25)
        paragraph.paragraph_format.space_after = Pt(7)
        run = paragraph.add_run(value)
        run.font.name = "Courier New"
        run.font.size = Pt(8.5)
        run.font.color.rgb = RGBColor(47, 74, 59)
    elif kind == "h2":
        paragraph = doc.add_heading(value, level=2)
        paragraph.paragraph_format.space_before = Pt(5)
        paragraph.paragraph_format.space_after = Pt(3)


def add_page_field(paragraph):
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instruction = OxmlElement("w:instrText")
    instruction.set(qn("xml:space"), "preserve")
    instruction.text = " PAGE "
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "1"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    for element in (begin, instruction, separate, text, end):
        run._r.append(element)


def build_docx():
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(0.62)
    section.bottom_margin = Inches(0.62)
    section.left_margin = Inches(0.78)
    section.right_margin = Inches(0.78)
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(9.5)
    normal.paragraph_format.space_after = Pt(4)
    for style_name, size in (("Heading 1", 14), ("Heading 2", 11)):
        style = doc.styles[style_name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor(32, 53, 43)
    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    add_page_field(footer)
    footer.add_run(" | Page")

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    if LOGO.exists():
        p.add_run().add_picture(str(LOGO), width=Inches(2.35))
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("PRINTLY")
    run.bold = True
    run.font.size = Pt(30)
    run.font.color.rgb = RGBColor(35, 45, 55)
    for text in ("PROJECT REPORT", "Submitted by", STUDENT, REGNO):
        p = doc.add_paragraph(text)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        if text in ("PROJECT REPORT", STUDENT, REGNO):
            p.runs[0].bold = text == "PROJECT REPORT"
    p = doc.add_paragraph("Under the guidance of")
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p = doc.add_paragraph(INSTRUCTOR)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.runs[0].bold = True
    for text in (
        "Department of Computer Science and Engineering",
        "Lovely School of Computer Science and Engineering",
        "Lovely Professional University, Phagwara, Punjab",
    ):
        p = doc.add_paragraph(text)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for label, url in (("Github: ", GITHUB), ("Live: ", LIVE)):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run(label).bold = True
        add_hyperlink(p, LIVE_LABEL if label == "Live: " else url, url)

    for title, blocks in PAGE_SPECS:
        doc.add_page_break()
        heading = doc.add_heading(title, level=1)
        heading.paragraph_format.space_after = Pt(8)
        for block in blocks:
            if block[0] == "h2":
                add_doc_block(doc, block)
            else:
                add_doc_block(doc, block)
    doc.save(DOCX_PATH)


PAGE_WIDTH, PAGE_HEIGHT = A4
PDF_LEFT = 52
PDF_RIGHT = PAGE_WIDTH - 52
PDF_CONTENT_WIDTH = PDF_RIGHT - PDF_LEFT


def pdf_wrapped(text, x, y, width=PDF_CONTENT_WIDTH, size=9, leading=12):
    pdf.setFont("Helvetica", size)
    pdf.setFillColor(HexColor("#252525"))
    max_chars = max(24, int(width / (size * 0.49)))
    for line in textwrap.wrap(str(text), width=max_chars, break_long_words=False):
        pdf.drawString(x, y, line)
        y -= leading
    return y - 3


def pdf_table(payload, x, y, font_size=7.6):
    headers, rows, widths = payload
    if not widths:
        widths = [PDF_CONTENT_WIDTH / len(headers)] * len(headers)
    else:
        widths = [width * 72 for width in widths]
    row_data = [headers, *rows]
    for row_index, row in enumerate(row_data):
        cell_lines = []
        for index, value in enumerate(row):
            max_chars = max(9, int((widths[index] - 10) / (font_size * 0.49)))
            cell_lines.append(textwrap.wrap(str(value), width=max_chars, break_long_words=False) or [""])
        row_height = max(22, max(len(lines) for lines in cell_lines) * (font_size + 2.4) + 10)
        pdf.setFillColor(HexColor("#dfe8e2") if row_index == 0 else HexColor("#ffffff"))
        pdf.setStrokeColor(HexColor("#98a69d"))
        pdf.rect(x, y - row_height, sum(widths), row_height, fill=1, stroke=1)
        cursor_x = x
        for col_index, lines in enumerate(cell_lines):
            pdf.setFillColor(HexColor("#20352b") if row_index == 0 else HexColor("#252525"))
            pdf.setFont("Helvetica-Bold" if row_index == 0 else "Helvetica", font_size)
            for line_index, line in enumerate(lines):
                pdf.drawString(cursor_x + 5, y - 12 - line_index * (font_size + 2.4), line)
            if col_index:
                pdf.setStrokeColor(HexColor("#98a69d"))
                pdf.line(cursor_x, y, cursor_x, y - row_height)
            cursor_x += widths[col_index]
        y -= row_height
    return y - 14


def draw_pdf_block(block, y):
    kind, value = block
    if kind == "h2":
        pdf.setFont("Helvetica-Bold", 10.5)
        pdf.setFillColor(HexColor("#2b5b43"))
        pdf.drawString(PDF_LEFT, y, value)
        return y - 18
    if kind == "p":
        return pdf_wrapped(value, PDF_LEFT, y)
    if kind == "caption":
        pdf.setFont("Helvetica-Oblique", 8)
        pdf.setFillColor(HexColor("#3a4b41"))
        pdf.drawString(PDF_LEFT, y, value)
        return y - 14
    if kind == "bullets":
        for item in value:
            lines = textwrap.wrap(item, width=98, break_long_words=False)
            for index, line in enumerate(lines):
                pdf.setFont("Helvetica", 8.7)
                pdf.setFillColor(HexColor("#252525"))
                pdf.drawString(PDF_LEFT + (0 if index else 2), y, ("- " if index == 0 else "  ") + line)
                y -= 11.5
            y -= 2
        return y - 2
    if kind == "table":
        return pdf_table(value, PDF_LEFT, y)
    if kind == "image":
        image_path, caption, max_width, max_height = value
        if not Path(image_path).exists():
            return y
        with Image.open(image_path) as image:
            ratio = image.width / image.height
        width = min(max_width * 72, PDF_CONTENT_WIDTH, max_height * 72 * ratio)
        height = width / ratio
        x = (PAGE_WIDTH - width) / 2
        pdf.drawImage(ImageReader(str(image_path)), x, y - height, width=width,
                      height=height, preserveAspectRatio=True, mask="auto")
        y -= height + 5
        pdf.setFont("Helvetica-Oblique", 8)
        pdf.drawCentredString(PAGE_WIDTH / 2, y, caption)
        return y - 16
    if kind == "code":
        pdf.setFont("Courier", 8.4)
        pdf.setFillColor(HexColor("#2f4a3b"))
        pdf.drawString(PDF_LEFT + 8, y, value)
        return y - 18
    return y


def draw_footer(page_number):
    pdf.setFont("Helvetica", 8)
    pdf.setFillColor(HexColor("#555555"))
    pdf.drawRightString(PDF_RIGHT, 25, f"{page_number} | Page")


def build_pdf():
    global pdf
    pdf = canvas.Canvas(str(PDF_PATH), pagesize=A4)
    pdf.setTitle("Printly Project Report")
    if LOGO.exists():
        with Image.open(LOGO) as logo:
            ratio = logo.width / logo.height
        logo_height = 104
        pdf.drawImage(ImageReader(str(LOGO)), PAGE_WIDTH / 2 - logo_height * ratio / 2,
                      PAGE_HEIGHT - 160, width=logo_height * ratio,
                      height=logo_height, preserveAspectRatio=True, mask="auto")
    pdf.setFillColor(HexColor("#20313a"))
    pdf.setFont("Helvetica-Bold", 30)
    pdf.drawCentredString(PAGE_WIDTH / 2, PAGE_HEIGHT - 205, "PRINTLY")
    pdf.setFillColor(HexColor("#252525"))
    pdf.setFont("Helvetica-Bold", 13)
    pdf.drawCentredString(PAGE_WIDTH / 2, PAGE_HEIGHT - 238, "PROJECT REPORT")
    pdf.setFont("Helvetica", 11)
    for text, y in (("Submitted by", PAGE_HEIGHT - 280), (STUDENT, PAGE_HEIGHT - 300),
                    (REGNO, PAGE_HEIGHT - 320), ("Under the guidance of", PAGE_HEIGHT - 365)):
        pdf.drawCentredString(PAGE_WIDTH / 2, y, text)
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawCentredString(PAGE_WIDTH / 2, PAGE_HEIGHT - 390, INSTRUCTOR)
    pdf.setFont("Helvetica", 10)
    for text, y in (
        ("Department of Computer Science and Engineering", PAGE_HEIGHT - 420),
        ("Lovely School of Computer Science and Engineering", PAGE_HEIGHT - 438),
        ("Lovely Professional University, Phagwara, Punjab", PAGE_HEIGHT - 456),
    ):
        pdf.drawCentredString(PAGE_WIDTH / 2, y, text)
    pdf.setFont("Helvetica-Bold", 10)
    github_y = PAGE_HEIGHT - 510
    live_y = PAGE_HEIGHT - 530
    github_label_width = pdf.stringWidth("Github: ", "Helvetica-Bold", 10)
    github_url_width = pdf.stringWidth(GITHUB, "Helvetica", 9.5)
    github_x = (PAGE_WIDTH - github_label_width - github_url_width) / 2
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(github_x, github_y, "Github: ")
    pdf.setFont("Helvetica", 9.5)
    pdf.drawString(github_x + github_label_width, github_y, GITHUB)
    pdf.linkURL(GITHUB, (github_x + github_label_width, github_y - 4,
                         github_x + github_label_width + github_url_width, github_y + 12), relative=0)
    live_label_width = pdf.stringWidth("Live: ", "Helvetica-Bold", 10)
    live_text_width = pdf.stringWidth(LIVE_LABEL, "Helvetica", 9.5)
    live_x = (PAGE_WIDTH - live_label_width - live_text_width) / 2
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(live_x, live_y, "Live: ")
    pdf.setFont("Helvetica", 9.5)
    pdf.drawString(live_x + live_label_width, live_y, LIVE_LABEL)
    pdf.linkURL(LIVE, (live_x + live_label_width, live_y - 4,
                       live_x + live_label_width + live_text_width, live_y + 12), relative=0)
    draw_footer(1)
    pdf.showPage()

    for page_number, (title, blocks) in enumerate(PAGE_SPECS, start=2):
        pdf.setFont("Helvetica-Bold", 13)
        pdf.setFillColor(HexColor("#20313a"))
        pdf.drawCentredString(PAGE_WIDTH / 2, PAGE_HEIGHT - 55, title)
        y = PAGE_HEIGHT - 82
        for block in blocks:
            y = draw_pdf_block(block, y)
        if y < 43:
            raise ValueError(f"PDF page {page_number} content overflows: {title} ({y:.1f} pt remaining)")
        draw_footer(page_number)
        pdf.showPage()
    pdf.save()


if __name__ == "__main__":
    build_docx()
    build_pdf()
    print(DOCX_PATH)
    print(PDF_PATH)
