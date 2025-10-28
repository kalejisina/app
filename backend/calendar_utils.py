# -*- coding: utf-8 -*-
import jdatetime
from datetime import datetime, timedelta
from typing import List, Dict, Optional

# تعطیلات رسمی ایران (سالانه)
IRANIAN_HOLIDAYS = {
    # عید نوروز
    "1/1": "عید نوروز",
    "1/2": "عید نوروز",
    "1/3": "عید نوروز",
    "1/4": "عید نوروز",
    
    # روز جمهوری اسلامی
    "1/12": "روز جمهوری اسلامی",
    "1/13": "روز طبیعت",
    
    # رحلت امام خمینی و قیام 15 خرداد
    "3/14": "رحلت امام خمینی",
    "3/15": "قیام 15 خرداد",
    
    # انقلاب اسلامی
    "11/22": "پیروزی انقلاب اسلامی",
    
    # ملی شدن نفت
    "1/29": "روز ملی شدن صنعت نفت",
}

# تعطیلات مذهبی (این تاریخ‌ها قمری هستند و باید هر سال محاسبه شوند)
# برای سادگی، تقریبی‌های سال 1403 را می‌گذاریم
RELIGIOUS_HOLIDAYS_1403 = {
    "10/20": "تاسوعای حسینی",
    "10/21": "عاشورای حسینی",
    "11/28": "اربعین حسینی",
    "3/3": "شهادت امام حسن عسکری",
    "3/8": "میلاد امام رضا",
    "6/3": "شهادت حضرت فاطمه",
    "7/13": "ولادت امام علی و روز پدر",
    "7/27": "مبعث رسول اکرم",
    "8/15": "ولادت امام مهدی",
    "9/21": "شهادت حضرت علی",
    "11/17": "میلاد پیامبر اکرم",
}

# تعطیلات 1404
RELIGIOUS_HOLIDAYS_1404 = {
    "10/10": "تاسوعای حسینی", 
    "10/11": "عاشورای حسینی",
    "11/18": "اربعین حسینی",
    "2/23": "شهادت امام حسن عسکری",
    "2/28": "میلاد امام رضا",
    "5/24": "شهادت حضرت فاطمه",
    "7/3": "ولادت امام علی و روز پدر",
    "7/17": "مبعث رسول اکرم",
    "8/5": "ولادت امام مهدی",
    "9/11": "شهادت حضرت علی",
    "11/7": "میلاد پیامبر اکرم",
}


class PersianCalendar:
    """کلاس مدیریت تقویم فارسی و تعطیلات"""
    
    def __init__(self):
        self.holidays = self._get_all_holidays()
    
    def _get_all_holidays(self) -> Dict[str, str]:
        """دریافت تمام تعطیلات"""
        all_holidays = {}
        all_holidays.update(IRANIAN_HOLIDAYS)
        all_holidays.update(RELIGIOUS_HOLIDAYS_1403)
        all_holidays.update(RELIGIOUS_HOLIDAYS_1404)
        return all_holidays
    
    def gregorian_to_jalali(self, date_str: str) -> str:
        """تبدیل تاریخ میلادی به شمسی
        
        Args:
            date_str: تاریخ به فرمت YYYY-MM-DD
            
        Returns:
            تاریخ شمسی به فرمت YYYY/MM/DD
        """
        try:
            year, month, day = map(int, date_str.split('-'))
            jalali_date = jdatetime.date.fromgregorian(year=year, month=month, day=day)
            return f"{jalali_date.year}/{jalali_date.month}/{jalali_date.day}"
        except:
            return date_str
    
    def jalali_to_gregorian(self, jalali_date_str: str) -> str:
        """تبدیل تاریخ شمسی به میلادی
        
        Args:
            jalali_date_str: تاریخ شمسی به فرمت YYYY/MM/DD
            
        Returns:
            تاریخ میلادی به فرمت YYYY-MM-DD
        """
        try:
            year, month, day = map(int, jalali_date_str.replace('/', '-').split('-'))
            jalali_date = jdatetime.date(year, month, day)
            gregorian_date = jalali_date.togregorian()
            return gregorian_date.strftime('%Y-%m-%d')
        except:
            return jalali_date_str
    
    def is_friday(self, date_str: str) -> bool:
        """بررسی جمعه بودن تاریخ (تاریخ میلادی)
        
        Args:
            date_str: تاریخ میلادی YYYY-MM-DD
            
        Returns:
            True اگر جمعه باشد
        """
        try:
            year, month, day = map(int, date_str.split('-'))
            date_obj = datetime(year, month, day)
            return date_obj.weekday() == 4  # جمعه = 4
        except:
            return False
    
    def is_holiday(self, date_str: str) -> tuple[bool, Optional[str]]:
        """بررسی تعطیل بودن یک تاریخ (تاریخ میلادی)
        
        Args:
            date_str: تاریخ میلادی YYYY-MM-DD
            
        Returns:
            (تعطیل است یا نه, نام تعطیلی)
        """
        try:
            # تبدیل به شمسی
            jalali = self.gregorian_to_jalali(date_str)
            parts = jalali.split('/')
            month_day = f"{parts[1]}/{parts[2]}"
            
            # بررسی جمعه
            if self.is_friday(date_str):
                return True, "جمعه"
            
            # بررسی تعطیلات رسمی
            if month_day in self.holidays:
                return True, self.holidays[month_day]
            
            return False, None
        except:
            return False, None
    
    def get_holidays_in_month(self, year: int, month: int) -> List[Dict]:
        """دریافت تعطیلات یک ماه خاص (شمسی)
        
        Args:
            year: سال شمسی
            month: ماه شمسی
            
        Returns:
            لیستی از تعطیلات
        """
        holidays_list = []
        
        # تعداد روزهای ماه
        if month <= 6:
            days = 31
        elif month <= 11:
            days = 30
        else:
            # بررسی سال کبیسه
            if self._is_leap_year(year):
                days = 30
            else:
                days = 29
        
        # بررسی هر روز
        for day in range(1, days + 1):
            jalali_date = jdatetime.date(year, month, day)
            gregorian_date = jalali_date.togregorian()
            gregorian_str = gregorian_date.strftime('%Y-%m-%d')
            
            is_holiday, holiday_name = self.is_holiday(gregorian_str)
            
            if is_holiday:
                holidays_list.append({
                    'date': f"{year}/{month}/{day}",
                    'gregorian_date': gregorian_str,
                    'name': holiday_name,
                    'is_friday': self.is_friday(gregorian_str)
                })
        
        return holidays_list
    
    def _is_leap_year(self, year: int) -> bool:
        """بررسی کبیسه بودن سال شمسی"""
        # الگوی 33 ساله
        cycle = [1, 5, 9, 13, 17, 22, 26, 30]
        year_in_cycle = year % 33
        return year_in_cycle in cycle
    
    def format_jalali_date(self, date_str: str, include_weekday: bool = False) -> str:
        """فرمت زیبای تاریخ شمسی
        
        Args:
            date_str: تاریخ میلادی YYYY-MM-DD
            include_weekday: شامل روز هفته
            
        Returns:
            تاریخ فرمت شده
        """
        try:
            year, month, day = map(int, date_str.split('-'))
            date_obj = datetime(year, month, day)
            jalali_date = jdatetime.date.fromgregorian(date=date_obj.date())
            
            # نام ماه‌ها
            month_names = [
                "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
                "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
            ]
            
            # نام روزهای هفته
            weekday_names = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه"]
            
            formatted = f"{jalali_date.day} {month_names[jalali_date.month - 1]} {jalali_date.year}"
            
            if include_weekday:
                weekday = weekday_names[date_obj.weekday() + 1 if date_obj.weekday() < 6 else 0]
                formatted = f"{weekday}، {formatted}"
            
            return formatted
        except:
            return date_str
    
    def get_month_name(self, month: int) -> str:
        """دریافت نام فارسی ماه"""
        month_names = [
            "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
            "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
        ]
        if 1 <= month <= 12:
            return month_names[month - 1]
        return ""
    
    def get_current_jalali_date(self) -> str:
        """دریافت تاریخ شمسی فعلی"""
        jalali_now = jdatetime.datetime.now()
        return f"{jalali_now.year}/{jalali_now.month}/{jalali_now.day}"
    
    def get_jalali_month_year(self) -> tuple[int, int]:
        """دریافت ماه و سال شمسی فعلی"""
        jalali_now = jdatetime.datetime.now()
        return jalali_now.month, jalali_now.year


# نمونه استفاده
calendar = PersianCalendar()
