"""Generate the selectable A4 PDFs from the same data used by /cv. Requires ReportLab."""
from datetime import date
from html import escape
import json
from pathlib import Path

from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate

root = Path(__file__).resolve().parents[1]
cv = json.loads((root / 'src/data/cv.json').read_text())
portfolio = 'https://edantasdias88.github.io/dantas-portfolio/'
months = {
    'pt-BR': 'jan fev mar abr mai jun jul ago set out nov dez'.split(),
    'en': 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(),
}
styles = {
    'title': ParagraphStyle('title', fontName='Helvetica-Bold', fontSize=24, leading=29, spaceAfter=4),
    'headline': ParagraphStyle('headline', fontSize=13, leading=16, spaceAfter=7),
    'contact': ParagraphStyle('contact', fontSize=9, leading=13, spaceAfter=10),
    'section': ParagraphStyle('section', fontName='Helvetica-Bold', fontSize=14, leading=18, spaceBefore=9, spaceAfter=6, keepWithNext=True),
    'role': ParagraphStyle('role', fontName='Helvetica-Bold', fontSize=11, leading=14, spaceBefore=4, spaceAfter=2, keepWithNext=True),
    'body': ParagraphStyle('body', fontSize=9.5, leading=12.7, spaceAfter=3, alignment=TA_LEFT),
    'bullet': ParagraphStyle('bullet', fontSize=9.5, leading=12.7, leftIndent=9, firstLineIndent=-8, spaceAfter=2),
}


def format_month(value, lang):
    year, month = map(int, value.split('-'))
    return f'{months[lang][month - 1]} {year}'


def format_duration(job, lang):
    if job['duration'] is None:
        year, month = map(int, job['start'].split('-'))
        today = date.today()
        duration = divmod((today.year - year) * 12 + today.month - month, 12)
    else:
        duration = job['duration']
    units = [('ano', 'anos'), ('mês', 'meses')] if lang == 'pt-BR' else [('year', 'years'), ('month', 'months')]
    return ' '.join(f'{count} {unit[count != 1]}' for count, unit in zip(duration, units) if count)


def render(lang, suffix):
    copy = cv['copy'][lang]
    parts = []
    def add(text, style='body'):
        parts.append(Paragraph(text, styles[style]))

    add(escape(cv['name']), 'title')
    add(escape(cv['headline']), 'headline')
    add(f'<a href="mailto:{cv["email"]}">{cv["email"]}</a> | {cv["phone"]}<br/><a href="{portfolio}">{portfolio}</a>', 'contact')
    add(escape(copy['about']), 'section')
    add(escape(copy['summary']))
    add(escape(copy['experience']), 'section')

    for job in cv['experience']:
        details = job['en' if lang == 'en' else 'pt']
        period = f'{format_month(job["start"], lang)} - {format_month(job["end"], lang) if job["end"] else copy["present"]}'
        duration = format_duration(job, lang)
        block = [
            Paragraph(escape(f'{details["role"]} | {job["company"]}'), styles['role']),
            Paragraph(escape(f'{period} | {duration}' if duration else period), styles['body']),
            *(Paragraph(escape(bullet), styles['bullet'], bulletText='•') for bullet in details['bullets']),
        ]
        if job.get('casePath'):
            url = portfolio + job['casePath'].lstrip('/') + '/'
            block.append(Paragraph(f'<a href="{url}">{escape(copy["caseLink"])}</a>', styles['body']))
        parts.append(KeepTogether(block))

    add(escape(copy['specialtiesTitle']), 'section')
    add(escape(', '.join(copy['specialties'])))
    add(escape(copy['knowledgeTitle']), 'section')
    for group, details in copy['knowledge']:
        add(f'<b>{escape(group)}</b><br/>{escape(details)}')
    add(escape(copy['softTitle']), 'section')
    add(escape(', '.join(copy['soft'])))
    add(escape(copy['languagesTitle']), 'section')
    add(escape(' | '.join(f'{language} - {level}' for language, level in copy['languages'])))
    add(escape(copy['objectiveTitle']), 'section')
    add(escape(copy['objective']))

    destination = root / f'public/cv/edilson-dantas-dias-{suffix}.pdf'
    doc = SimpleDocTemplate(str(destination), pagesize=A4, title=f'CV - {cv["name"]}', author=cv['name'],
                            leftMargin=17*mm, rightMargin=17*mm, topMargin=15*mm, bottomMargin=15*mm)
    doc.build(parts)


for language, code in [('pt-BR', 'pt'), ('en', 'en')]:
    render(language, code)
