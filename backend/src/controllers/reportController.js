const ReportService = require("../services/reportService");
const { successResponse } = require("../utils/responseFormatter");

exports.getMonthlyReport = async (req, res, next) => {
    try {
        const date = new Date();
        const month = req.query.month || date.getMonth() + 1;
        const year = req.query.year || date.getFullYear();
        const result = await ReportService.generateMonthlyReport(req.user.id, month, year);
        return successResponse(res, "Monthly report generated", result, 200);
    } catch (error) {
        next(error);
    }
};

exports.exportCsv = async (req, res, next) => {
    try {
        const date = new Date();
        const month = req.query.month || date.getMonth() + 1;
        const year = req.query.year || date.getFullYear();
        const csvData = await ReportService.exportToCsv(req.user.id, month, year);
        
        res.header("Content-Type", "text/csv");
        res.attachment("report.csv");
        return res.send(csvData);
    } catch (error) {
        next(error);
    }
};

exports.exportPdf = async (req, res, next) => {
    try {
        const date = new Date();
        const month = req.query.month || date.getMonth() + 1;
        const year = req.query.year || date.getFullYear();
        const pdfData = await ReportService.exportToPdf(req.user.id, month, year);
        
        return successResponse(res, "PDF export placeholder", { pdfData }, 200);
    } catch (error) {
        next(error);
    }
};
