import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
  PageBreak
} from 'docx'
import { saveAs } from 'file-saver'

// Bosch brand colors
const BOSCH_BLUE = '0078D4'
const BOSCH_DARK = '333333'
const HEADER_GRAY = 'F0F0F0'

/**
 * Generate a professional MCE Estimation Proposal Word document
 * @param {Object} params - The proposal parameters
 * @param {Object} params.projectInfo - Project information (name, customer, activityType, jiraTicket)
 * @param {Object} params.selections - Selected sizes by indicator ID
 * @param {Object} params.comments - Comments by indicator ID
 * @param {Array} params.indicators - All indicators data
 * @param {Object} params.totals - Calculated totals (effort, duration, cost, selectedCount)
 */
export async function generateProposal({ projectInfo, selections, comments, indicators, totals }) {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  // Group selected indicators by category
  const selectedByCategory = {}
  Object.entries(selections).forEach(([indicatorId, size]) => {
    if (size && size !== 'NA') {
      const indicator = indicators.find(i => i.id === parseInt(indicatorId))
      if (indicator) {
        if (!selectedByCategory[indicator.category]) {
          selectedByCategory[indicator.category] = []
        }
        selectedByCategory[indicator.category].push({
          indicator,
          size,
          sizing: indicator.sizing.find(s => s.size === size),
          comment: comments[indicatorId] || ''
        })
      }
    }
  })

  // Create document sections
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: 'Segoe UI',
            size: 22 // 11pt
          }
        }
      }
    },
    sections: [
      {
        properties: {},
        children: [
          // Header with Bosch styling
          new Paragraph({
            children: [
              new TextRun({
                text: 'MCE KEY INDICATOR',
                bold: true,
                size: 48,
                color: BOSCH_BLUE
              })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'ESTIMATION PROPOSAL',
                bold: true,
                size: 48,
                color: BOSCH_DARK
              })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 }
          }),

          // Project Info Box
          new Paragraph({
            children: [
              new TextRun({
                text: 'PROJECT INFORMATION',
                bold: true,
                size: 28,
                color: BOSCH_BLUE
              })
            ],
            spacing: { before: 400, after: 200 }
          }),

          createInfoTable([
            ['Project Name', projectInfo.projectName || 'Untitled Project'],
            ['Customer', projectInfo.customer || 'Not specified'],
            ['Activity Type', projectInfo.activityType || 'Integration'],
            ['Jira Ticket', projectInfo.jiraTicket || 'N/A'],
            ['Date Generated', currentDate],
            ['Status', 'Draft - Pending Review']
          ]),

          // Executive Summary
          new Paragraph({
            children: [
              new TextRun({
                text: 'EXECUTIVE SUMMARY',
                bold: true,
                size: 28,
                color: BOSCH_BLUE
              })
            ],
            spacing: { before: 600, after: 200 }
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: `This proposal presents the estimated effort, duration, and cost for the ${projectInfo.activityType || 'Integration'} project "${projectInfo.projectName || 'Untitled'}". `,
                size: 22
              }),
              new TextRun({
                text: `The assessment covers ${totals.selectedCount} key indicators across ${Object.keys(selectedByCategory).length} categories.`,
                size: 22
              })
            ],
            spacing: { after: 300 }
          }),

          // Summary Stats Table
          createSummaryTable(totals),

          // Detailed Breakdown by Category
          new Paragraph({
            children: [
              new TextRun({
                text: 'DETAILED BREAKDOWN',
                bold: true,
                size: 28,
                color: BOSCH_BLUE
              })
            ],
            spacing: { before: 600, after: 200 }
          }),

          ...createCategoryBreakdowns(selectedByCategory),

          // Comments Section (if any)
          ...createCommentsSection(selectedByCategory),

          // Footer
          new Paragraph({
            children: [
              new TextRun({
                text: '─'.repeat(60),
                color: 'CCCCCC'
              })
            ],
            spacing: { before: 600 }
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Generated by MCE Key Indicator Estimation Tool',
                italics: true,
                size: 18,
                color: '888888'
              })
            ],
            alignment: AlignmentType.CENTER
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Bosch Digital | M&A Integration Program',
                italics: true,
                size: 18,
                color: '888888'
              })
            ],
            alignment: AlignmentType.CENTER
          })
        ]
      }
    ]
  })

  // Generate and download
  const blob = await Packer.toBlob(doc)
  const filename = `MCE_Proposal_${(projectInfo.projectName || 'Untitled').replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.docx`
  saveAs(blob, filename)

  return filename
}

function createInfoTable(rows) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(([label, value]) => 
      new TableRow({
        children: [
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            shading: { fill: HEADER_GRAY, type: ShadingType.CLEAR },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: label, bold: true, size: 22 })
                ]
              })
            ]
          }),
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: value, size: 22 })
                ]
              })
            ]
          })
        ]
      })
    ),
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
      left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
      right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
      insideVertical: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }
    }
  })
}

function createSummaryTable(totals) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          createSummaryCell('Total Effort', `${totals.effort} Person Days`, false),
          createSummaryCell('Duration', `~${totals.duration} Weeks`, false),
          createSummaryCell('Estimated Cost', `€${totals.cost.toLocaleString()}`, true)
        ]
      })
    ]
  })
}

function createSummaryCell(label, value, isHighlight) {
  return new TableCell({
    width: { size: 33, type: WidthType.PERCENTAGE },
    shading: { 
      fill: isHighlight ? BOSCH_BLUE : HEADER_GRAY, 
      type: ShadingType.CLEAR 
    },
    children: [
      new Paragraph({
        children: [
          new TextRun({ 
            text: label, 
            bold: true, 
            size: 20,
            color: isHighlight ? 'FFFFFF' : BOSCH_DARK
          })
        ],
        alignment: AlignmentType.CENTER
      }),
      new Paragraph({
        children: [
          new TextRun({ 
            text: value, 
            bold: true, 
            size: 28,
            color: isHighlight ? 'FFFFFF' : BOSCH_DARK
          })
        ],
        alignment: AlignmentType.CENTER,
        spacing: { before: 100 }
      })
    ]
  })
}

function createCategoryBreakdowns(selectedByCategory) {
  const elements = []

  Object.entries(selectedByCategory).forEach(([category, items]) => {
    // Category header
    elements.push(
      new Paragraph({
        children: [
          new TextRun({
            text: category,
            bold: true,
            size: 24,
            color: BOSCH_DARK
          })
        ],
        spacing: { before: 300, after: 150 }
      })
    )

    // Category table
    const tableRows = [
      // Header row
      new TableRow({
        children: [
          createHeaderCell('Indicator', 40),
          createHeaderCell('Size', 10),
          createHeaderCell('Effort (PD)', 15),
          createHeaderCell('Duration', 15),
          createHeaderCell('Cost (€)', 20)
        ]
      }),
      // Data rows
      ...items.map(({ indicator, size, sizing }) => 
        new TableRow({
          children: [
            new TableCell({
              width: { size: 40, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({ text: indicator.title, size: 20 })
                  ]
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: `ID: ${indicator.indicatorId}`, size: 16, color: '888888' })
                  ]
                })
              ]
            }),
            new TableCell({
              width: { size: 10, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({ 
                      text: size, 
                      bold: true, 
                      size: 22,
                      color: size === 'S' ? '28a745' : size === 'M' ? 'ffc107' : 'dc3545'
                    })
                  ],
                  alignment: AlignmentType.CENTER
                })
              ]
            }),
            new TableCell({
              width: { size: 15, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `${sizing?.effortDays || 0}`, size: 22 })],
                  alignment: AlignmentType.CENTER
                })
              ]
            }),
            new TableCell({
              width: { size: 15, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `${sizing?.durationWeeks || 0} wks`, size: 22 })],
                  alignment: AlignmentType.CENTER
                })
              ]
            }),
            new TableCell({
              width: { size: 20, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `€${(sizing?.costEUR || 0).toLocaleString()}`, size: 22 })],
                  alignment: AlignmentType.RIGHT
                })
              ]
            })
          ]
        })
      )
    ]

    elements.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: tableRows,
        borders: {
          top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
          bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
          left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
          right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
          insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
          insideVertical: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }
        }
      })
    )
  })

  return elements
}

function createHeaderCell(text, widthPercent) {
  return new TableCell({
    width: { size: widthPercent, type: WidthType.PERCENTAGE },
    shading: { fill: BOSCH_BLUE, type: ShadingType.CLEAR },
    children: [
      new Paragraph({
        children: [
          new TextRun({ text, bold: true, size: 20, color: 'FFFFFF' })
        ],
        alignment: AlignmentType.CENTER
      })
    ]
  })
}

function createCommentsSection(selectedByCategory) {
  const itemsWithComments = []
  
  Object.entries(selectedByCategory).forEach(([category, items]) => {
    items.forEach(item => {
      if (item.comment) {
        itemsWithComments.push({
          category,
          indicator: item.indicator.title,
          comment: item.comment
        })
      }
    })
  })

  if (itemsWithComments.length === 0) {
    return []
  }

  return [
    new Paragraph({
      children: [
        new TextRun({
          text: 'NOTES & COMMENTS',
          bold: true,
          size: 28,
          color: BOSCH_BLUE
        })
      ],
      spacing: { before: 600, after: 200 }
    }),
    ...itemsWithComments.map(({ indicator, comment }) => 
      new Paragraph({
        children: [
          new TextRun({ text: `${indicator}: `, bold: true, size: 22 }),
          new TextRun({ text: comment, size: 22 })
        ],
        spacing: { after: 150 }
      })
    )
  ]
}
