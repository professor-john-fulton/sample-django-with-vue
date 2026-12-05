from django.db import models


class Event(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    event_date = models.DateTimeField()
    location = models.CharField(max_length=200)

    def __str__(self):
        return self.title

    class Meta:
        ordering = ['event_date']