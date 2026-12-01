package com.snapscreen.snapscreen_api.parser.read;

import com.snapscreen.snapscreen_api.model.resumeparser.TextItem;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PdfReaderTest {
    @TempDir
    Path temporary;

    @Test
    void extractsTextAndPageNumbersFromBothInputs() throws IOException {
        Path documentPath = temporary.resolve("résumé.pdf");
        try (PDDocument document = new PDDocument()) {
            writePage(document, "First page");
            writePage(document, "Second page");
            document.save(documentPath.toFile());
        }

        PdfReader reader = new PdfReader();
        byte[] bytes = Files.readAllBytes(documentPath);
        var fileText = reader.extractTextFromPdf(documentPath.toFile());
        var streamText = reader.extractTextFromPdf(new ByteArrayInputStream(bytes));
        assertEquals(fileText.stream().map(TextItem::getText).toList(),
                streamText.stream().map(TextItem::getText).toList());
        assertEquals("Firstpage", streamText.stream().filter(item -> item.getPageNumber() == 1)
                .map(TextItem::getText).collect(Collectors.joining()));
        assertEquals("Secondpage", streamText.stream().filter(item -> item.getPageNumber() == 2)
                .map(TextItem::getText).collect(Collectors.joining()));
    }

    @Test
    void rejectsPlainTextInput() {
        byte[] bytes = "This file is plain text.".getBytes(StandardCharsets.UTF_8);
        assertThrows(IOException.class, () -> new PdfReader().extractTextFromPdf(new ByteArrayInputStream(bytes)));
    }

    private static void writePage(PDDocument document, String text) throws IOException {
        PDPage page = new PDPage();
        document.addPage(page);
        try (PDPageContentStream content = new PDPageContentStream(document, page)) {
            content.beginText();
            content.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
            content.newLineAtOffset(50, 700);
            content.showText(text);
            content.endText();
        }
    }
}
