import os
import sys
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_header_footer(num_pages)
            super().showPage()
        super().save()

    def draw_header_footer(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))
        
        # Header (pages after cover/page 1)
        if self._pageNumber > 1:
            self.drawString(54, 750, "SkillSwap – MERN Stack Knowledge Exchange Platform")
            self.setStrokeColor(colors.HexColor("#CBD5E1"))
            self.setLineWidth(0.5)
            self.line(54, 744, 558, 744)

        # Footer
        self.setStrokeColor(colors.HexColor("#CBD5E1"))
        self.setLineWidth(0.5)
        self.line(54, 50, 558, 50)
        
        self.drawString(54, 38, "SkillSwap Project Documentation © 2026")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(558, 38, page_str)
        self.restoreState()

def build_pdf(filename="SkillSwap_Documentation.pdf"):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=26,
        leading=32,
        textColor=colors.HexColor("#1E1B4B"),
        alignment=0,
        spaceAfter=6
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=13,
        leading=18,
        textColor=colors.HexColor("#4F46E5"),
        spaceAfter=15
    )

    h1_style = ParagraphStyle(
        'DocH1',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=20,
        textColor=colors.HexColor("#1E293B"),
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'DocH2',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=colors.HexColor("#4338CA"),
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor("#334155"),
        spaceAfter=6
    )

    bullet_style = ParagraphStyle(
        'DocBullet',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#334155"),
        leftIndent=12,
        spaceAfter=4
    )

    code_style = ParagraphStyle(
        'DocCode',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor("#0F172A"),
        backColor=colors.HexColor("#F1F5F9"),
        borderColor=colors.HexColor("#E2E8F0"),
        borderWidth=0.5,
        borderPadding=6,
        spaceAfter=8
    )

    tbl_header_style = ParagraphStyle(
        'TblHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.white
    )

    tbl_cell_style = ParagraphStyle(
        'TblCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=colors.HexColor("#1E293B")
    )

    story = []

    # Title & Subtitle Banner
    story.append(Spacer(1, 10))
    story.append(Paragraph("SkillSwap Platform", title_style))
    story.append(Paragraph("Full MERN Stack Knowledge Exchange Application – Project Documentation", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor("#4F46E5"), spaceAfter=15))

    # Executive Overview
    story.append(Paragraph("1. Executive Overview & Concept", h1_style))
    story.append(Paragraph(
        "<b>SkillSwap</b> is a modern, peer-to-peer knowledge exchange web application built using the MERN stack "
        "(MongoDB, Express.js, React.js, Node.js). The platform enables users to share their expertise with others "
        "while simultaneously acquiring new skills from peer mentors. Based on the philosophy <i>'I teach what I know and learn what I don't know'</i>, "
        "SkillSwap eliminates subscription fees in favor of mutual collaborative learning.",
        body_style
    ))

    story.append(Spacer(1, 4))
    story.append(Paragraph("<b>Core User Value Drivers:</b>", body_style))
    story.append(Paragraph("• <b>Dual Skill Profile:</b> Declare skills to teach with proficiency levels and skills desired for learning.", bullet_style))
    story.append(Paragraph("• <b>Smart Reverse Matching:</b> Intelligent calculation of mutual skill exchange compatibility scores.", bullet_style))
    story.append(Paragraph("• <b>Real-Time Communication:</b> WebSocket powered 1-on-1 instant chat with online status indicators.", bullet_style))
    story.append(Paragraph("• <b>Session Scheduling:</b> Interactive booking of video calls (Google Meet / Jitsi integration).", bullet_style))
    story.append(Paragraph("• <b>Reputation & Reviews:</b> Transparent peer ratings and feedback scores after completed sessions.", bullet_style))

    story.append(Spacer(1, 8))

    # Architecture & Tech Stack
    story.append(Paragraph("2. Technical Stack & System Architecture", h1_style))
    
    tech_data = [
        [Paragraph("Layer", tbl_header_style), Paragraph("Technologies", tbl_header_style), Paragraph("Role & Key Packages", tbl_header_style)],
        [Paragraph("Frontend UI", tbl_cell_style), Paragraph("React 18, Vite, Tailwind CSS", tbl_cell_style), Paragraph("Single Page Application with custom glassmorphism design system, Lucide React icons.", tbl_cell_style)],
        [Paragraph("Routing & State", tbl_cell_style), Paragraph("React Router DOM v6, Context API", tbl_cell_style), Paragraph("AuthContext, SocketContext, and ToastContext for global state management.", tbl_cell_style)],
        [Paragraph("Backend Server", tbl_cell_style), Paragraph("Node.js, Express.js", tbl_cell_style), Paragraph("RESTful API architecture with middleware for auth, validation, and error handling.", tbl_cell_style)],
        [Paragraph("Real-Time Engine", tbl_cell_style), Paragraph("Socket.IO", tbl_cell_style), Paragraph("Bi-directional WebSocket communication for live messaging and typing status.", tbl_cell_style)],
        [Paragraph("Database", tbl_cell_style), Paragraph("MongoDB, Mongoose ORM", tbl_cell_style), Paragraph("Data persistence with fallback to mongodb-memory-server and auto-seeder.", tbl_cell_style)],
        [Paragraph("Security", tbl_cell_style), Paragraph("JWT, bcryptjs, CORS", tbl_cell_style), Paragraph("JSON Web Tokens for protected routes, password hashing with salt rounds.", tbl_cell_style)]
    ]

    t_tech = Table(tech_data, colWidths=[90, 140, 274])
    t_tech.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#4F46E5")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(t_tech)

    story.append(Spacer(1, 10))

    # Database Models
    story.append(Paragraph("3. Database Schema Design", h1_style))
    story.append(Paragraph(
        "The application utilizes Mongoose ODM with seven primary collection models:", body_style
    ))

    schema_data = [
        [Paragraph("Model", tbl_header_style), Paragraph("Key Fields & Types", tbl_header_style), Paragraph("Description", tbl_header_style)],
        [Paragraph("User", tbl_cell_style), Paragraph("name, username, email, password, skillsToTeach[], skillsToLearn[], rating, reviewCount, role", tbl_cell_style), Paragraph("User account credentials, bio, proficiency levels, and reputation.", tbl_cell_style)],
        [Paragraph("Skill", tbl_cell_style), Paragraph("name, category, description, icon", tbl_cell_style), Paragraph("Global taxonomy of available skill topics across programming, design, etc.", tbl_cell_style)],
        [Paragraph("Connection", tbl_cell_style), Paragraph("sender, receiver, message, skillsOffered[], skillsRequested[], status", tbl_cell_style), Paragraph("Swap requests tracking ('pending', 'accepted', 'rejected', 'cancelled').", tbl_cell_style)],
        [Paragraph("Message", tbl_cell_style), Paragraph("sender, receiver, connection, message, read", tbl_cell_style), Paragraph("Persistent 1-on-1 chat history between connected users.", tbl_cell_style)],
        [Paragraph("Session", tbl_cell_style), Paragraph("teacher, learner, skill, date, time, duration, meetingLink, status", tbl_cell_style), Paragraph("Scheduled video learning sessions with Google Meet/Jitsi links.", tbl_cell_style)],
        [Paragraph("Review", tbl_cell_style), Paragraph("reviewer, reviewedUser, session, rating, comment", tbl_cell_style), Paragraph("Peer ratings (1-5 stars) and feedback comments.", tbl_cell_style)],
        [Paragraph("Notification", tbl_cell_style), Paragraph("recipient, sender, type, message, link, read", tbl_cell_style), Paragraph("In-app notifications for requests, messages, and sessions.", tbl_cell_style)]
    ]

    t_schema = Table(schema_data, colWidths=[80, 210, 214])
    t_schema.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#312E81")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(t_schema)

    story.append(Spacer(1, 10))

    # Smart Matching Algorithm
    story.append(Paragraph("4. Smart Skill Matching Algorithm", h1_style))
    story.append(Paragraph(
        "The backend matching system evaluates reverse skill compatibility between the active user and other platform users. "
        "Compatibility scores are calculated using the following mathematical formula:",
        body_style
    ))

    story.append(Paragraph(
        "Match Score = Skill Reverse Overlap (up to 60%) + Location Similarity (15%) + Availability Match (15%) + Rating Bonus (10%)",
        code_style
    ))

    story.append(Paragraph(
        "• <b>Reverse Overlap:</b> Matches what User A wants to learn against what User B teaches, and what User B wants to learn against what User A teaches.<br/>"
        "• <b>Mutual Swap Badge:</b> Flagged as a <i>'Perfect SkillSwap Match!'</i> when mutual two-way teaching occurs.",
        body_style
    ))

    story.append(Spacer(1, 10))

    # REST API Reference
    story.append(Paragraph("5. REST API Endpoints Reference", h1_style))
    
    api_data = [
        [Paragraph("Method", tbl_header_style), Paragraph("Endpoint Path", tbl_header_style), Paragraph("Access", tbl_header_style), Paragraph("Purpose", tbl_header_style)],
        [Paragraph("POST", tbl_cell_style), Paragraph("/api/auth/register", tbl_cell_style), Paragraph("Public", tbl_cell_style), Paragraph("Register new account & issue JWT", tbl_cell_style)],
        [Paragraph("POST", tbl_cell_style), Paragraph("/api/auth/login", tbl_cell_style), Paragraph("Public", tbl_cell_style), Paragraph("Authenticate user & issue JWT", tbl_cell_style)],
        [Paragraph("GET", tbl_cell_style), Paragraph("/api/users", tbl_cell_style), Paragraph("Public", tbl_cell_style), Paragraph("Explore users with skill/level filters", tbl_cell_style)],
        [Paragraph("GET", tbl_cell_style), Paragraph("/api/users/matches", tbl_cell_style), Paragraph("Private", tbl_cell_style), Paragraph("Calculate smart skill match scores", tbl_cell_style)],
        [Paragraph("PUT", tbl_cell_style), Paragraph("/api/users/profile", tbl_cell_style), Paragraph("Private", tbl_cell_style), Paragraph("Update bio, profession, and location", tbl_cell_style)],
        [Paragraph("POST", tbl_cell_style), Paragraph("/api/connections", tbl_cell_style), Paragraph("Private", tbl_cell_style), Paragraph("Send connection request", tbl_cell_style)],
        [Paragraph("PUT", tbl_cell_style), Paragraph("/api/connections/:id/accept", tbl_cell_style), Paragraph("Private", tbl_cell_style), Paragraph("Accept connection request", tbl_cell_style)],
        [Paragraph("GET", tbl_cell_style), Paragraph("/api/messages/:userId", tbl_cell_style), Paragraph("Private", tbl_cell_style), Paragraph("Fetch chat history with connection", tbl_cell_style)],
        [Paragraph("POST", tbl_cell_style), Paragraph("/api/sessions", tbl_cell_style), Paragraph("Private", tbl_cell_style), Paragraph("Schedule learning session", tbl_cell_style)],
        [Paragraph("POST", tbl_cell_style), Paragraph("/api/reviews", tbl_cell_style), Paragraph("Private", tbl_cell_style), Paragraph("Submit star rating & review", tbl_cell_style)],
        [Paragraph("GET", tbl_cell_style), Paragraph("/api/admin/stats", tbl_cell_style), Paragraph("Admin", tbl_cell_style), Paragraph("Fetch platform system metrics", tbl_cell_style)]
    ]

    t_api = Table(api_data, colWidths=[55, 145, 60, 244])
    t_api.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#4338CA")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_api)

    story.append(Spacer(1, 10))

    # Installation & Running
    story.append(Paragraph("6. Setup & Local Execution Guide", h1_style))
    
    story.append(Paragraph(
        "<b>Folder Location:</b> <code>C:\\Projects\\Mongodb projects\\skillswap</code>", body_style
    ))

    story.append(Paragraph(
        "# Install backend dependencies:\ncd server && npm install\n\n# Install frontend dependencies:\ncd client && npm install\n\n# Start Backend API Server (Port 5000):\ncd server && npm run dev\n\n# Start Frontend Client (Port 5173):\ncd client && npm run dev",
        code_style
    ))

    story.append(Spacer(1, 4))
    story.append(Paragraph("<b>Pre-Seeded Demo Test Accounts:</b>", body_style))
    story.append(Paragraph("• <b>John Doe (React/Java Teacher):</b> <code>john@example.com</code> / <code>password123</code>", bullet_style))
    story.append(Paragraph("• <b>Sarah Jenkins (Python/AI Teacher):</b> <code>sarah@example.com</code> / <code>password123</code>", bullet_style))
    story.append(Paragraph("• <b>Navateja (Platform Admin):</b> <code>navateja@example.com</code> / <code>password123</code>", bullet_style))

    story.append(Spacer(1, 14))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#E2E8F0"), spaceAfter=10))
    story.append(Paragraph("<font color='#64748B' size='8.5'><b>SkillSwap Platform Tagline:</b> Share Knowledge. Learn Skills. Grow Together.</font>", ParagraphStyle('CenterTag', parent=styles['Normal'], alignment=1)))

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"PDF successfully generated: {filename}")

if __name__ == '__main__':
    build_pdf()
