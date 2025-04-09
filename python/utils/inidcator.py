from typing import Literal


IndicatorStatus = Literal["enabled", "disabled", "none"]

class Indicator:
   def __init__(self):
      self.payment: IndicatorStatus = "none"
      self.barrier: IndicatorStatus = "none"
      self.cam: IndicatorStatus = "none"
      self.printer: IndicatorStatus = "none"

   def get(self) -> dict:
      return {
         "payment": self.payment,
         "barrier": self.barrier,
         "cam": self.cam,
         "printer": self.printer
      }