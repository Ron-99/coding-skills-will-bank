var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var Transaction = /** @class */ (function () {
    function Transaction(originAccount, destinyAccount, amount, date) {
        this.originAccount = originAccount;
        this.destinyAccount = destinyAccount;
        this.amount = amount;
        this.date = date;
        this.destinyAccount = destinyAccount;
        this.originAccount = originAccount;
        this.amount = amount;
        this.date = date;
    }
    ;
    return Transaction;
}());
function parseTransaction(value) {
    var _a = value.split(" "), originAccount = _a[0], destinyAccount = _a[1], amount = _a[2], date = _a[3];
    return new Transaction(originAccount, destinyAccount, Number.parseFloat(amount !== null && amount !== void 0 ? amount : "0"), date);
}
var transaction = parseTransaction("conta-1 conta-2 876.23 2023-01-31");
var DuplicateTransactionError = /** @class */ (function (_super) {
    __extends(DuplicateTransactionError, _super);
    function DuplicateTransactionError() {
        return _super.call(this, "Transação duplicada") || this;
    }
    return DuplicateTransactionError;
}(Error));
var TransactionRepositoryImpl = /** @class */ (function () {
    function TransactionRepositoryImpl() {
        this.transactions = [];
    }
    TransactionRepositoryImpl.prototype.ingest = function (transactionString) {
        var transaction = parseTransaction(transactionString);
        if (this.transactions.some(function (tr) {
            return tr.amount === transaction.amount &&
                tr.date === transaction.date &&
                tr.destinyAccount === transaction.destinyAccount &&
                tr.originAccount === transaction.originAccount;
        }))
            throw new DuplicateTransactionError();
        this.transactions.push(transaction);
    };
    TransactionRepositoryImpl.prototype.fetchHistory = function (accountId) {
        var transactions = this.transactions.filter(function (transaction) {
            return transaction.destinyAccount === accountId ||
                transaction.originAccount === accountId;
        });
        return __spreadArray([], transactions, true);
    };
    TransactionRepositoryImpl.prototype.isBalanceConsistent = function (accountId, currentBalance) {
        var transactions = this.fetchHistory(accountId);
        var sendedAmount = transactions.reduce(function (total, transaction) {
            if (transaction.originAccount === accountId)
                return total + transaction.amount;
            return total;
        }, 0);
        var receiveAmount = transactions.reduce(function (total, transaction) {
            if (transaction.destinyAccount === accountId)
                return total + transaction.amount;
            return total;
        }, 0);
        return (receiveAmount - sendedAmount) === currentBalance;
    };
    return TransactionRepositoryImpl;
}());
var transactionRepo = new TransactionRepositoryImpl();
transactionRepo.ingest("conta-1 conta-2 10.50 2023-01-31");
transactionRepo.ingest("conta-2 conta-3 10.50 2023-01-31");
transactionRepo.ingest("conta-3 conta-2 10.50 2023-01-31");
console.log(transactionRepo.isBalanceConsistent("conta-4", 0));
