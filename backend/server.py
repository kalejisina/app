from fastapi import FastAPI, APIRouter, Depends, HTTPException, status, Header, Cookie, Query
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv
import httpx
import jwt
from passlib.context import CryptContext
import random
import jdatetime
from persiantools.jdatetime import JalaliDate, JalaliDateTime
from calendar_utils import PersianCalendar

# Initialize Persian Calendar
persian_calendar = PersianCalendar()

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'hr_system_db')]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"

# Create the main app
app = FastAPI(title="HR Management System")
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class UserRole(str):
    SUPER_ADMIN = "super_admin"
    COMPANY_ADMIN = "company_admin"
    ACCOUNTANT = "accountant"
    EMPLOYEE = "employee"

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    phone: Optional[str] = None
    picture: Optional[str] = None
    role: str = UserRole.EMPLOYEE
    company_id: Optional[str] = None
    session_token: Optional[str] = None
    session_expiry: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Company(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    address: Optional[str] = None
    phone: Optional[str] = None
    registration_number: Optional[str] = None
    admin_user_id: str
    work_start_time: str = "08:00"
    work_end_time: str = "17:00"
    overtime_rate: float = 1.4
    night_shift_rate: float = 1.35
    holiday_rate: float = 1.4
    subscription_expires_at: Optional[datetime] = None
    trial_days: int = 30
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Employee(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    user_id: Optional[str] = None
    employee_number: str
    first_name: str
    last_name: str
    national_id: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    position: Optional[str] = None
    base_salary: int = 0
    account_number: Optional[str] = None
    insurance_number: Optional[str] = None
    hire_date: Optional[datetime] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WorkingHours(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    employee_id: str
    company_id: str
    date: str
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    regular_hours: float = 0
    overtime_hours: float = 0
    night_shift_hours: float = 0
    holiday_hours: float = 0
    is_late: bool = False
    late_minutes: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SalarySetting(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    employee_insurance_rate: float = 7.0
    employer_insurance_rate: float = 23.0
    tax_rate: float = 10.0
    housing_allowance: int = 0
    food_allowance: int = 0
    transport_allowance: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SalaryCalculation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    employee_id: str
    company_id: str
    month: str
    year: int
    base_salary: int
    overtime_pay: int = 0
    night_shift_pay: int = 0
    holiday_pay: int = 0
    housing_allowance: int = 0
    food_allowance: int = 0
    transport_allowance: int = 0
    gross_salary: int = 0
    employee_insurance: int = 0
    tax_amount: int = 0
    total_deductions: int = 0
    net_salary: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Wallet(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    balance: int = 0
    total_charged: int = 0
    last_transaction_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PaymentGateway(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    api_key: str
    merchant_id: Optional[str] = None
    is_active: bool = True
    is_default: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LegalBadge(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    image_url: str
    link_url: Optional[str] = None
    is_active: bool = True
    order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============ AUTH HELPERS ============

def create_token(user_id: str, role: str, company_id: Optional[str] = None) -> str:
    payload = {
        "user_id": user_id,
        "role": role,
        "company_id": company_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token: str) -> Dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except:
        return None

async def get_current_user(authorization: Optional[str] = Header(None), session_token: Optional[str] = Cookie(None)) -> User:
    token = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
    elif session_token:
        token = session_token
    
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user_doc = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")
    
    return User(**user_doc)

# ============ AUTH ENDPOINTS ============

@api_router.post("/auth/google/session")
async def process_google_session(session_id: str = Header(None, alias="X-Session-ID")):
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            response.raise_for_status()
            data = response.json()
            
            # Check if user exists
            user_doc = await db.users.find_one({"email": data["email"]}, {"_id": 0})
            
            session_token = data["session_token"]
            session_expiry = datetime.now(timezone.utc) + timedelta(days=7)
            
            if not user_doc:
                # Create new user
                new_user = User(
                    email=data["email"],
                    name=data.get("name", ""),
                    picture=data.get("picture"),
                    role=UserRole.EMPLOYEE,
                    session_token=session_token,
                    session_expiry=session_expiry
                )
                await db.users.insert_one(new_user.model_dump())
                user = new_user
            else:
                user = User(**user_doc)
                await db.users.update_one(
                    {"id": user.id},
                    {"$set": {"session_token": session_token, "session_expiry": session_expiry}}
                )
            
            token = create_token(user.id, user.role, user.company_id)
            
            response = JSONResponse({
                "user": user.model_dump(mode="json"),
                "token": token
            })
            response.set_cookie(
                key="session_token",
                value=session_token,
                httponly=True,
                secure=True,
                samesite="none",
                max_age=7*24*60*60
            )
            return response
            
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

@api_router.post("/auth/sms/send")
async def send_sms_otp(phone: str):
    # Mock OTP for testing - in production use Kavenegar
    otp_code = str(random.randint(100000, 999999))
    
    # Store OTP in database with 5 min expiry
    await db.otp_codes.delete_many({"phone": phone})
    await db.otp_codes.insert_one({
        "phone": phone,
        "code": otp_code,
        "created_at": datetime.now(timezone.utc),
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=5)
    })
    
    return {"message": "OTP sent", "otp": otp_code}

@api_router.post("/auth/sms/verify")
async def verify_sms_otp(phone: str, code: str):
    otp_doc = await db.otp_codes.find_one({
        "phone": phone,
        "code": code,
        "expires_at": {"$gt": datetime.now(timezone.utc)}
    })
    
    if not otp_doc:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    
    # Delete used OTP
    await db.otp_codes.delete_one({"phone": phone})
    
    # Check if user exists
    user_doc = await db.users.find_one({"phone": phone}, {"_id": 0})
    
    if not user_doc:
        new_user = User(
            email=f"{phone}@temp.com",
            name="User",
            phone=phone,
            role=UserRole.EMPLOYEE
        )
        await db.users.insert_one(new_user.model_dump())
        user = new_user
    else:
        user = User(**user_doc)
    
    token = create_token(user.id, user.role, user.company_id)
    
    return {"user": user.model_dump(mode="json"), "token": token}

@api_router.get("/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@api_router.post("/auth/logout")
async def logout():
    response = JSONResponse({"message": "Logged out"})
    response.delete_cookie("session_token")
    return response

# ============ COMPANY ENDPOINTS ============

@api_router.post("/companies")
async def create_company(company: Company, current_user: User = Depends(get_current_user)):
    company.admin_user_id = current_user.id
    company.subscription_expires_at = datetime.now(timezone.utc) + timedelta(days=company.trial_days)
    
    await db.companies.insert_one(company.model_dump())
    
    # Update user role to company admin
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"role": UserRole.COMPANY_ADMIN, "company_id": company.id}}
    )
    
    # Create wallet for company
    wallet = Wallet(company_id=company.id)
    await db.wallets.insert_one(wallet.model_dump())
    
    # Create default salary settings
    salary_setting = SalarySetting(company_id=company.id)
    await db.salary_settings.insert_one(salary_setting.model_dump())
    
    return company

@api_router.get("/companies")
async def get_companies(current_user: User = Depends(get_current_user)):
    if current_user.role == UserRole.SUPER_ADMIN:
        companies = await db.companies.find({}, {"_id": 0}).to_list(1000)
    else:
        companies = await db.companies.find({"id": current_user.company_id}, {"_id": 0}).to_list(1)
    return companies

@api_router.get("/companies/{company_id}")
async def get_company(company_id: str, current_user: User = Depends(get_current_user)):
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

@api_router.put("/companies/{company_id}")
async def update_company(company_id: str, updates: Dict, current_user: User = Depends(get_current_user)):
    await db.companies.update_one({"id": company_id}, {"$set": updates})
    return {"message": "Company updated"}

# ============ EMPLOYEE ENDPOINTS ============

@api_router.post("/employees")
async def create_employee(employee: Employee, current_user: User = Depends(get_current_user)):
    employee.company_id = current_user.company_id
    await db.employees.insert_one(employee.model_dump())
    return employee

@api_router.get("/employees")
async def get_employees(current_user: User = Depends(get_current_user)):
    employees = await db.employees.find({"company_id": current_user.company_id}, {"_id": 0}).to_list(1000)
    return employees

@api_router.get("/employees/{employee_id}")
async def get_employee(employee_id: str, current_user: User = Depends(get_current_user)):
    employee = await db.employees.find_one({"id": employee_id}, {"_id": 0})
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return employee

@api_router.put("/employees/{employee_id}")
async def update_employee(employee_id: str, updates: Dict, current_user: User = Depends(get_current_user)):
    await db.employees.update_one({"id": employee_id}, {"$set": updates})
    return {"message": "Employee updated"}

@api_router.delete("/employees/{employee_id}")
async def delete_employee(employee_id: str, current_user: User = Depends(get_current_user)):
    await db.employees.update_one({"id": employee_id}, {"$set": {"is_active": False}})
    return {"message": "Employee deleted"}

# ============ WORKING HOURS ENDPOINTS ============

def calculate_hours(check_in: str, check_out: str, work_start: str, work_end: str, date_str: str) -> Dict:
    from datetime import datetime as dt
    
    # Parse times
    check_in_time = dt.strptime(check_in, "%H:%M")
    check_out_time = dt.strptime(check_out, "%H:%M")
    work_start_time = dt.strptime(work_start, "%H:%M")
    work_end_time = dt.strptime(work_end, "%H:%M")
    
    # Calculate late
    is_late = check_in_time > work_start_time
    late_minutes = int((check_in_time - work_start_time).total_seconds() / 60) if is_late else 0
    
    # Total worked hours
    total_minutes = (check_out_time - check_in_time).total_seconds() / 60
    total_hours = total_minutes / 60
    
    # Regular hours (8 hours max)
    regular_hours = min(8, total_hours)
    
    # Overtime hours
    overtime_hours = max(0, total_hours - 8)
    
    # Night shift hours (22:00 - 06:00)
    night_shift_hours = 0
    if check_out_time.hour >= 22 or check_out_time.hour < 6:
        night_shift_hours = overtime_hours * 0.5
    
    # Holiday hours - بررسی با تقویم فارسی
    is_holiday_day, holiday_name = persian_calendar.is_holiday(date_str)
    holiday_hours = total_hours if is_holiday_day else 0
    
    return {
        "regular_hours": round(regular_hours, 2),
        "overtime_hours": round(overtime_hours, 2),
        "night_shift_hours": round(night_shift_hours, 2),
        "holiday_hours": round(holiday_hours, 2),
        "is_late": is_late,
        "late_minutes": late_minutes,
        "is_holiday": is_holiday_day,
        "holiday_name": holiday_name
    }

@api_router.post("/working-hours")
async def create_working_hours(working_hours: WorkingHours, current_user: User = Depends(get_current_user)):
    working_hours.company_id = current_user.company_id
    
    if working_hours.check_in and working_hours.check_out:
        company = await db.companies.find_one({"id": current_user.company_id}, {"_id": 0})
        calc = calculate_hours(
            working_hours.check_in,
            working_hours.check_out,
            company["work_start_time"],
            company["work_end_time"],
            working_hours.date
        )
        working_hours.regular_hours = calc["regular_hours"]
        working_hours.overtime_hours = calc["overtime_hours"]
        working_hours.night_shift_hours = calc["night_shift_hours"]
        working_hours.holiday_hours = calc["holiday_hours"]
        working_hours.is_late = calc["is_late"]
        working_hours.late_minutes = calc["late_minutes"]
    
    await db.working_hours.insert_one(working_hours.model_dump())
    return working_hours

@api_router.get("/working-hours")
async def get_working_hours(employee_id: Optional[str] = None, month: Optional[str] = None, current_user: User = Depends(get_current_user)):
    query = {"company_id": current_user.company_id}
    if employee_id:
        query["employee_id"] = employee_id
    if month:
        query["date"] = {"$regex": f"^{month}"}
    
    hours = await db.working_hours.find(query, {"_id": 0}).to_list(1000)
    return hours

# ============ SALARY ENDPOINTS ============

@api_router.get("/salary-settings")
async def get_salary_settings(current_user: User = Depends(get_current_user)):
    settings = await db.salary_settings.find_one({"company_id": current_user.company_id}, {"_id": 0})
    return settings or {}

@api_router.put("/salary-settings")
async def update_salary_settings(updates: Dict, current_user: User = Depends(get_current_user)):
    await db.salary_settings.update_one(
        {"company_id": current_user.company_id},
        {"$set": updates},
        upsert=True
    )
    return {"message": "Settings updated"}

@api_router.post("/salary-calculations/calculate")
async def calculate_salary(employee_id: str, month: str, year: int, current_user: User = Depends(get_current_user)):
    # Get employee
    employee = await db.employees.find_one({"id": employee_id}, {"_id": 0})
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Get salary settings
    settings = await db.salary_settings.find_one({"company_id": current_user.company_id}, {"_id": 0})
    if not settings:
        settings = SalarySetting(company_id=current_user.company_id).model_dump()
    
    # Get company
    company = await db.companies.find_one({"id": current_user.company_id}, {"_id": 0})
    
    # Get working hours for the month
    hours = await db.working_hours.find({
        "employee_id": employee_id,
        "date": {"$regex": f"^{year}-{month.zfill(2)}"}
    }, {"_id": 0}).to_list(1000)
    
    total_overtime = sum(h.get("overtime_hours", 0) for h in hours)
    total_night_shift = sum(h.get("night_shift_hours", 0) for h in hours)
    total_holiday = sum(h.get("holiday_hours", 0) for h in hours)
    
    hourly_rate = employee["base_salary"] / 220
    
    overtime_pay = int(total_overtime * hourly_rate * company["overtime_rate"])
    night_shift_pay = int(total_night_shift * hourly_rate * company["night_shift_rate"])
    holiday_pay = int(total_holiday * hourly_rate * company["holiday_rate"])
    
    gross_salary = (
        employee["base_salary"] +
        overtime_pay +
        night_shift_pay +
        holiday_pay +
        settings.get("housing_allowance", 0) +
        settings.get("food_allowance", 0) +
        settings.get("transport_allowance", 0)
    )
    
    employee_insurance = int(gross_salary * settings.get("employee_insurance_rate", 7) / 100)
    tax_amount = int(gross_salary * settings.get("tax_rate", 10) / 100)
    total_deductions = employee_insurance + tax_amount
    net_salary = gross_salary - total_deductions
    
    calculation = SalaryCalculation(
        employee_id=employee_id,
        company_id=current_user.company_id,
        month=month,
        year=year,
        base_salary=employee["base_salary"],
        overtime_pay=overtime_pay,
        night_shift_pay=night_shift_pay,
        holiday_pay=holiday_pay,
        housing_allowance=settings.get("housing_allowance", 0),
        food_allowance=settings.get("food_allowance", 0),
        transport_allowance=settings.get("transport_allowance", 0),
        gross_salary=gross_salary,
        employee_insurance=employee_insurance,
        tax_amount=tax_amount,
        total_deductions=total_deductions,
        net_salary=net_salary
    )
    
    # Save or update
    await db.salary_calculations.update_one(
        {"employee_id": employee_id, "month": month, "year": year},
        {"$set": calculation.model_dump()},
        upsert=True
    )
    
    return calculation

@api_router.get("/salary-calculations")
async def get_salary_calculations(month: Optional[str] = None, year: Optional[int] = None, current_user: User = Depends(get_current_user)):
    query = {"company_id": current_user.company_id}
    if month:
        query["month"] = month
    if year:
        query["year"] = year
    
    calculations = await db.salary_calculations.find(query, {"_id": 0}).to_list(1000)
    return calculations

@api_router.get("/salary-calculations/{employee_id}")
async def get_employee_salary(employee_id: str, month: str, year: int, current_user: User = Depends(get_current_user)):
    calculation = await db.salary_calculations.find_one({
        "employee_id": employee_id,
        "month": month,
        "year": year
    }, {"_id": 0})
    
    if not calculation:
        raise HTTPException(status_code=404, detail="Salary calculation not found")
    
    employee = await db.employees.find_one({"id": employee_id}, {"_id": 0})
    
    return {
        "calculation": calculation,
        "employee": employee
    }

# ============ WALLET ENDPOINTS ============

@api_router.get("/wallet")
async def get_wallet(current_user: User = Depends(get_current_user)):
    wallet = await db.wallets.find_one({"company_id": current_user.company_id}, {"_id": 0})
    return wallet or {"balance": 0}

@api_router.post("/wallet/charge")
async def charge_wallet(amount: int, current_user: User = Depends(get_current_user)):
    # Mock payment - in production integrate with ZarinPal
    await db.wallets.update_one(
        {"company_id": current_user.company_id},
        {
            "$inc": {"balance": amount, "total_charged": amount},
            "$set": {"last_transaction_at": datetime.now(timezone.utc)}
        },
        upsert=True
    )
    
    return {"message": "Wallet charged successfully", "amount": amount}

# ============ SUPER ADMIN ENDPOINTS ============

@api_router.get("/admin/companies")
async def admin_get_companies(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(status_code=403, detail="Access denied")
    
    companies = await db.companies.find({}, {"_id": 0}).to_list(1000)
    return companies

@api_router.put("/admin/companies/{company_id}/subscription")
async def update_subscription(company_id: str, days: int, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(status_code=403, detail="Access denied")
    
    new_expiry = datetime.now(timezone.utc) + timedelta(days=days)
    await db.companies.update_one(
        {"id": company_id},
        {"$set": {"subscription_expires_at": new_expiry}}
    )
    
    return {"message": "Subscription updated"}

@api_router.get("/admin/payment-gateways")
async def get_payment_gateways(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(status_code=403, detail="Access denied")
    
    gateways = await db.payment_gateways.find({}, {"_id": 0}).to_list(100)
    return gateways

@api_router.post("/admin/payment-gateways")
async def create_payment_gateway(gateway: PaymentGateway, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await db.payment_gateways.insert_one(gateway.model_dump())
    return gateway

@api_router.get("/admin/legal-badges")
async def get_legal_badges():
    badges = await db.legal_badges.find({"is_active": True}, {"_id": 0}).sort("order", 1).to_list(100)
    return badges

@api_router.post("/admin/legal-badges")
async def create_legal_badge(badge: LegalBadge, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await db.legal_badges.insert_one(badge.model_dump())
    return badge

@api_router.delete("/admin/legal-badges/{badge_id}")
async def delete_legal_badge(badge_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await db.legal_badges.update_one({"id": badge_id}, {"$set": {"is_active": False}})
    return {"message": "Badge deleted"}

# ============ CALENDAR ENDPOINTS ============

@api_router.get("/calendar/holidays")
async def get_holidays(month: int, year: int):
    """دریافت تعطیلات یک ماه خاص (شمسی)"""
    holidays = persian_calendar.get_holidays_in_month(year, month)
    return holidays

@api_router.get("/calendar/check-holiday")
async def check_holiday(date: str):
    """بررسی تعطیل بودن یک تاریخ (میلادی)"""
    is_holiday, holiday_name = persian_calendar.is_holiday(date)
    jalali_date = persian_calendar.gregorian_to_jalali(date)
    formatted_date = persian_calendar.format_jalali_date(date, include_weekday=True)
    
    return {
        "gregorian_date": date,
        "jalali_date": jalali_date,
        "formatted_date": formatted_date,
        "is_holiday": is_holiday,
        "holiday_name": holiday_name,
        "is_friday": persian_calendar.is_friday(date)
    }

@api_router.get("/calendar/current")
async def get_current_date():
    """دریافت تاریخ فعلی به شمسی"""
    jalali_date = persian_calendar.get_current_jalali_date()
    month, year = persian_calendar.get_jalali_month_year()
    month_name = persian_calendar.get_month_name(month)
    
    return {
        "jalali_date": jalali_date,
        "month": month,
        "year": year,
        "month_name": month_name,
        "formatted": f"{jalali_date.split('/')[2]} {month_name} {year}"
    }

@api_router.post("/calendar/convert")
async def convert_date(gregorian: Optional[str] = None, jalali: Optional[str] = None):
    """تبدیل تاریخ میلادی به شمسی یا بالعکس"""
    if gregorian:
        jalali_result = persian_calendar.gregorian_to_jalali(gregorian)
        formatted = persian_calendar.format_jalali_date(gregorian, include_weekday=True)
        return {
            "gregorian": gregorian,
            "jalali": jalali_result,
            "formatted": formatted
        }
    elif jalali:
        gregorian_result = persian_calendar.jalali_to_gregorian(jalali)
        return {
            "jalali": jalali,
            "gregorian": gregorian_result
        }
    else:
        raise HTTPException(status_code=400, detail="Either gregorian or jalali date required")

# ============ DASHBOARD STATS ============

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    if current_user.role == UserRole.SUPER_ADMIN:
        total_companies = await db.companies.count_documents({})
        active_companies = await db.companies.count_documents({"is_active": True})
        total_users = await db.users.count_documents({})
        
        return {
            "total_companies": total_companies,
            "active_companies": active_companies,
            "total_users": total_users
        }
    else:
        total_employees = await db.employees.count_documents({"company_id": current_user.company_id, "is_active": True})
        
        # Get today's attendance
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        present_today = await db.working_hours.count_documents({
            "company_id": current_user.company_id,
            "date": today,
            "check_in": {"$ne": None}
        })
        
        wallet = await db.wallets.find_one({"company_id": current_user.company_id}, {"_id": 0})
        balance = wallet.get("balance", 0) if wallet else 0
        
        return {
            "total_employees": total_employees,
            "present_today": present_today,
            "absent_today": total_employees - present_today,
            "wallet_balance": balance
        }

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
