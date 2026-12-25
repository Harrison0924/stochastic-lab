from django.db import models
class Record(models.Model):
    name=models.CharField(max_length=90,unique=True)
    data=models.JSONField()
