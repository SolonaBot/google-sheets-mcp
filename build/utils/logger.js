import winston from 'winston';
const { format } = winston;
const logger = winston.createLogger({
    level: 'info',
    format: format.combine(format.timestamp(), format.json()),
    transports: [
        new winston.transports.File({ filename: 'sheets-mcp.log' }),
        new winston.transports.Console({
            format: format.combine(format.colorize(), format.simple())
        })
    ]
});
export default logger;
//# sourceMappingURL=logger.js.map