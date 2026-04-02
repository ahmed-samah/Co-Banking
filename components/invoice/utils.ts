export const numberToWords = (n?: number, currency: 'USD' | 'MVR' = 'USD'): string => {
    if (n === null || n === undefined) return '';
    const num = Number(n);
    if (isNaN(num)) return '';

    const currencyName = currency === 'USD' ? 'US Dollars' : 'Maldivian Rufiyaa';
    const centsName = currency === 'USD' ? 'Cents' : 'Laari';
    
    if (num === 0) return `(Zero ${currencyName})`;

    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function convertLessThanOneThousand(num: number): string {
        if (num === 0) return '';
        if (num < 20) return ones[num];
        if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + ones[num % 10] : '');
        return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 !== 0 ? ' ' + convertLessThanOneThousand(num % 100) : '');
    }
    
    function convert(num: number): string {
        if (num === 0) return 'Zero';
        let result = '';
        if (num >= 1000) {
            result += convertLessThanOneThousand(Math.floor(num / 1000)) + ' Thousand';
            num %= 1000;
            if (num > 0) result += ' ';
        }
        if (num > 0) {
            result += convertLessThanOneThousand(num);
        }
        return result.trim();
    }
    
    const integerPart = Math.floor(num);
    const fractionalPart = Math.round((num - integerPart) * 100);

    let words = convert(integerPart);

    words += ` ${currencyName}`;

    if (fractionalPart > 0) {
        words += ' And ' + convert(fractionalPart) + ` ${centsName}`;
    }

    return `(${words})`;
};