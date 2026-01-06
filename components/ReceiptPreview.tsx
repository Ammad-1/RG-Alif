import React from 'react';
import { ReceiptData, PaymentType } from '../types';

interface ReceiptPreviewProps {
    data: ReceiptData;
    logoUrl: string | null;
}

// Company Information - Alif Finance (Private) Limited
const COMPANY_INFO = {
    name: 'Alif Finance (Private) Limited',
    shortName: 'Alif Finance',
    tagline: 'Your Trusted Financial Partner',
    ntn: 'G522681',
    address: '3rd floor, Kickstart, Plot 88, Chinar Road, I-10/3, Islamabad',
};

// Dynamic thank you messages based on payment type
const getThankYouMessage = (paymentType: PaymentType): string => {
    const paymentWord = {
        [PaymentType.DOWN_PAYMENT]: 'down payment',
        [PaymentType.INSTALLMENT]: 'installment payment',
        [PaymentType.FULL_PAYMENT]: 'full payment',
        [PaymentType.OTHER]: 'payment',
    }[paymentType] || 'payment';

    return `Thank you for your ${paymentWord}. We truly appreciate your trust in Alif Finance. Should you have any questions or require assistance, please do not hesitate to contact us. We look forward to serving you again.`;
};

const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({ data, logoUrl }) => {
    const formatCurrency = (amount: number) => {
        if (!amount && amount !== 0) return '—';
        const numberPart = new Intl.NumberFormat('en-PK', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(amount);

        return `Rs. ${numberPart}`;
    };

    const formatCNIC = (cnic: string | undefined) => {
        if (!cnic) return '—';
        // Auto-format CNIC if needed
        const cleaned = cnic.replace(/\D/g, '');
        if (cleaned.length === 13) {
            return `${cleaned.slice(0, 5)}-${cleaned.slice(5, 12)}-${cleaned.slice(12)}`;
        }
        return cnic;
    };

    return (
        <div className="bg-white text-slate-900 shadow-xl print:shadow-none w-full max-w-2xl mx-auto aspect-[1/1.5] print:aspect-auto print:max-w-none print:w-full print:h-auto relative flex flex-col overflow-hidden print:overflow-visible print:border-none">

            {/* Top Brand Stripe */}
            <div className="h-2 w-full bg-gradient-to-r from-alif-500 to-alif-600 print:bg-alif-500"></div>

            <div className="p-8 md:p-10 flex-grow flex flex-col text-[11px]">

                {/* Header */}
                <div className="flex justify-between items-start mb-8 pb-6 border-b border-slate-100">
                    <div>
                        {/* Always show the Alif Finance logo */}
                        <div className="mb-3">
                            <img src="/alif-logo.jpg" alt="Alif Finance" className="h-12 object-contain" />
                        </div>
                        <div className="text-[9px] text-slate-500 space-y-0.5 leading-relaxed">
                            <p className="font-semibold text-slate-700">{COMPANY_INFO.name}</p>
                            <p>{COMPANY_INFO.address}</p>
                            <p>NTN: {COMPANY_INFO.ntn}</p>
                        </div>
                    </div>

                    <div className="text-right">
                        <div className="bg-alif-50 border border-alif-100 rounded-lg px-4 py-3 mb-2">
                            <h1 className="text-xl font-serif font-bold text-slate-900 tracking-tight">PAYMENT RECEIPT</h1>
                            <p className="text-alif-600 font-mono font-bold text-sm tracking-wide mt-1">{data.receiptNumber}</p>
                        </div>
                        <p className="text-slate-500 text-xs">Date: <span className="font-medium text-slate-700">{data.date}</span></p>
                    </div>
                </div>

                {/* Customer Information Box */}
                <div className="bg-slate-50 rounded-lg p-4 mb-6">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3 border-b border-slate-200 pb-2">Customer Information</h3>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                        <div>
                            <span className="text-slate-400">Name:</span>
                            <span className="font-semibold text-slate-800 ml-2">{data.customerName || "—"}</span>
                        </div>
                        <div>
                            <span className="text-slate-400">CNIC:</span>
                            <span className="font-mono font-medium text-slate-700 ml-2">{formatCNIC(data.customerCNIC)}</span>
                        </div>
                        <div>
                            <span className="text-slate-400">Phone:</span>
                            <span className="font-medium text-slate-700 ml-2">{data.customerPhone || "—"}</span>
                        </div>
                        <div className="col-span-2">
                            <span className="text-slate-400">Address:</span>
                            <span className="font-medium text-slate-700 ml-2">{data.customerAddress || "—"}</span>
                        </div>
                    </div>
                </div>

                {/* Product/Asset Details (if present) */}
                {(data.productDescription || data.assetModel) && (
                    <div className="bg-amber-50/50 rounded-lg p-4 mb-6 border border-amber-100">
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-amber-600 mb-3">Product / Asset Details</h3>
                        <div className="grid grid-cols-1 gap-2">
                            {data.productDescription && (
                                <div>
                                    <span className="text-amber-600/70">Product:</span>
                                    <span className="font-semibold text-slate-800 ml-2">{data.productDescription}</span>
                                </div>
                            )}
                            {data.assetModel && (
                                <div>
                                    <span className="text-amber-600/70">Model/Details:</span>
                                    <span className="font-medium text-slate-700 ml-2">{data.assetModel}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Amount & Payment Info */}
                <div className="mb-6">
                    <div className="flex items-end justify-between border-b-2 border-alif-500 pb-4 mb-4">
                        <div>
                            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1">Amount Received</div>
                            <span className="text-3xl font-sans font-bold text-slate-900 tracking-tight">
                                {formatCurrency(data.amount)}
                            </span>
                        </div>
                        <div className="flex gap-2">
                            <span className="bg-alif-100 text-alif-700 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wide">
                                {data.paymentType}
                            </span>
                            <span className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wide">
                                {data.paymentMethod}
                            </span>
                        </div>
                    </div>

                    {/* Payment Details Grid */}
                    <div className="grid grid-cols-3 gap-4 text-center">
                        {data.totalFinancedAmount ? (
                            <div className="bg-slate-50 rounded-lg p-3">
                                <div className="text-[9px] text-slate-400 uppercase tracking-wide mb-1">Total Financed</div>
                                <div className="font-semibold text-slate-700">{formatCurrency(data.totalFinancedAmount)}</div>
                            </div>
                        ) : null}
                        {data.balanceRemaining !== undefined && data.balanceRemaining > 0 ? (
                            <div className="bg-red-50 rounded-lg p-3">
                                <div className="text-[9px] text-red-400 uppercase tracking-wide mb-1">Balance Due</div>
                                <div className="font-semibold text-red-600">{formatCurrency(data.balanceRemaining)}</div>
                            </div>
                        ) : null}
                        {data.paymentType === PaymentType.INSTALLMENT && (
                            <div className="bg-blue-50 rounded-lg p-3">
                                <div className="text-[9px] text-blue-400 uppercase tracking-wide mb-1">Installment</div>
                                <div className="font-semibold text-blue-700">{data.installmentNumber} of {data.totalInstallments}</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Transaction References */}
                {(data.bankReference || data.transactionId) && (
                    <div className="grid grid-cols-2 gap-4 mb-6 text-[10px]">
                        {data.bankReference && (
                            <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                                <span className="text-slate-400">Bank Reference:</span>
                                <span className="font-mono font-medium text-slate-700">{data.bankReference}</span>
                            </div>
                        )}
                        {data.transactionId && (
                            <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                                <span className="text-slate-400">Transaction ID:</span>
                                <span className="font-mono font-medium text-slate-700">{data.transactionId}</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Description */}
                {data.description && (
                    <div className="mb-6">
                        <h3 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">Remarks</h3>
                        <p className="text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-3">
                            {data.description}
                        </p>
                    </div>
                )}

                <div className="flex-grow min-h-[40px]"></div>

                {/* Footer */}
                <div className="flex justify-between items-end pt-6 border-t border-dashed border-slate-200">
                    <div className="space-y-3">
                        <div className="text-[9px] text-slate-500 max-w-[280px] leading-relaxed bg-slate-50 rounded-lg p-3">
                            <p className="font-semibold text-slate-600 mb-1">Thank You!</p>
                            <p>{getThankYouMessage(data.paymentType)}</p>
                        </div>
                        <div className="text-[8px] text-slate-400 max-w-[280px] leading-tight">
                            This is a computer-generated receipt.<br />
                            Valid without physical signature.
                        </div>
                    </div>

                    <div className="text-right flex flex-col items-end">
                        {/* Company Stamp */}
                        <div className="mb-2">
                            <img src="/alif-stamp.png" alt="Company Stamp" className="w-24 h-24 object-contain" />
                        </div>
                        <div className="border-t-2 border-slate-400 w-48 mb-2"></div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500" style={{ fontFamily: 'Inter, sans-serif' }}>Authorized Signatory</div>
                        <div className="text-[9px] font-semibold text-slate-600 mt-1 tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>{COMPANY_INFO.name}</div>
                    </div>
                </div>

            </div>

            {/* Bottom Accent */}
            <div className="h-1.5 w-full bg-gradient-to-r from-alif-500 to-alif-600 print:bg-alif-500"></div>

            {/* Footer Bar */}
            <div className="bg-slate-50 px-8 py-2 text-center text-[8px] text-slate-400">
                <p>{COMPANY_INFO.tagline} | {COMPANY_INFO.address}</p>
            </div>
        </div>
    );
};

export default ReceiptPreview;